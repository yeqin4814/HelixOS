"use server"

import { NexusProvider } from "@/lib/agent/nexus-provider";
import { logger } from "@/lib/agents/voltagent-config";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { Notebook, ResearchIngestionSegment } from "@/types/research";
import crypto from "crypto";

/**
 * Server Actions for Research Notebook (backed by Open Notebook MCP)
 */

const nexus = new NexusProvider({ 
    mock: process.env.NODE_ENV === 'development' && !process.env.OPEN_NOTEBOOK_MCP_URL 
});

export type NotebookActionResult = 
    | { success: true; data: any; error?: never | null }
    | { success: false; data?: never; error: string };

/**
 * Unified parser for Nexus/MCP tool responses to handle varied JSON schemas and string results.
 */
function parseNexusResponse(nexusResult: any, toolName: string): NotebookActionResult {
    let parsed: any = nexusResult;
    
    if (typeof nexusResult === 'string') {
        try {
            parsed = JSON.parse(nexusResult);
        } catch (e) {
            console.warn(`[RESEARCH] ${toolName} result is not JSON, treating as raw:`, nexusResult);
            return { success: true, data: nexusResult };
        }
    }

    // Standard MCP/Nexus envelope handling
    const data = parsed.data !== undefined ? parsed.data : parsed;
    const success = parsed.success !== undefined ? (!!parsed.success) : true;
    const error = parsed.error || null;

    if (success && !error) {
        return { success: true, data: data };
    } else {
        return { success: false, error: error ? String(error) : 'Unknown failure' };
    }
}

export async function createResearchNotebook(title: string, context?: string): Promise<NotebookActionResult> {
    logger.info(`[RESEARCH] Creating notebook: ${title}`);
    try {
        const resultString = await nexus.callNotebookTool('create_notebook', { 
            title: title, 
            description: context 
        });
        const result = parseNexusResponse(resultString, 'create_notebook');
        
        if (!result.success) {
            logger.warn(`[RESEARCH] Create notebook failed: ${result.error || 'Unknown error'}`);
        }
        revalidatePath('/research-notebook');
        return result;
    } catch (error: any) {
        logger.error(`[RESEARCH] Create notebook exception: ${error.message}`);
        return { success: false, error: error.message };
    }
}

export async function addResearchNoteAction(notebookId: string, title: string, content: string, source_url?: string): Promise<NotebookActionResult> {
    logger.info(`[RESEARCH] Adding note to ${notebookId}: ${title}`);
    try {
        const resultString = await nexus.callNotebookTool('create_note', { 
            notebook_id: notebookId, 
            title, 
            content,
            metadata: { source_url }
        });
        const result = parseNexusResponse(resultString, 'create_note');
        
        if (!result.success) {
            logger.warn(`[RESEARCH] Add note failed for ${notebookId}: ${result.error || 'Unknown error'}`);
        }
        revalidatePath(`/research-notebook/${notebookId}`);
        return result;
    } catch (error: any) {
        logger.error(`[RESEARCH] Add note exception: ${error.message}`);
        return { success: false, error: error.message };
    }
}

export async function searchResearchNotesAction(notebookId: string, query: string): Promise<NotebookActionResult> {
    logger.info(`[RESEARCH] Searching in ${notebookId}: ${query}`);
    try {
        const result = await nexus.callNotebookTool('search_notes', { 
            notebook_id: notebookId, 
            query 
        });
        return parseNexusResponse(result, 'search_notes');
    } catch (error: any) {
        logger.error(`[RESEARCH] Search failed: ${error.message}`);
        throw error;
    }
}

export async function listResearchNotebooksAction(): Promise<NotebookActionResult> {
    try {
        const result = await nexus.callNotebookTool('list_notebooks', {});
        return parseNexusResponse(result, 'list_notebooks');
    } catch (error: any) {
        logger.error(`[RESEARCH] List notebooks failed: ${error.message}`);
        return { success: false, error: error.message };
    }
}

export async function getResearchNotebookAction(notebookId: string): Promise<NotebookActionResult> {
    try {
        const result = await nexus.callNotebookTool('get_notebook', { notebook_id: notebookId });
        return parseNexusResponse(result, 'get_notebook');
    } catch (error: any) {
        console.error('Notebook action failure:', { tool: 'get_notebook', args: { notebookId }, error: error.message })
        return { success: false, error: error.message || 'Operation failed' }
    }
}

/**
 * Add a discovery result (PubMed, Clinical Trials, or Cochrane) to a notebook
 * Persists the result to the database with deduplication
 */
export async function addDiscoveryResultToNotebook(
    documentId: string,
    source: "pubmed" | "clinical-trials" | "cochrane",
    notebookId: string
): Promise<{ success: boolean; segmentId?: string; error?: string }> {
    try {
        // Fetch the discovery result from cache or API
        const result = await getDiscoveryResult(source, documentId);
        if (!result) {
            return { success: false, error: 'Discovery result not found' };
        }

        // Calculate checksum for deduplication
        const checksum = crypto.createHash('sha256').update(result.title).digest('hex');

        // Check for existing segment in same notebook
        const existing = await db.query(
            `SELECT id FROM research_ingestion_segments 
             WHERE notebookId = ? AND discoveryChecksum = ?`,
            [notebookId, checksum]
        );

        if (existing && existing.length > 0) {
            return { success: false, error: 'This result already exists in this notebook' };
        }

        // Create segment in database
        const segmentId = crypto.randomUUID();
        const now = new Date();

        await db.execute(
            `INSERT INTO research_ingestion_segments 
             (id, notebookId, discoverySource, discoveryId, discoveryChecksum, content, metadata, createdAt, updatedAt)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                segmentId,
                notebookId,
                source,
                documentId,
                checksum,
                JSON.stringify(result),
                JSON.stringify({
                    title: result.title,
                    authors: result.authors || result.author,
                    journal: result.journal,
                    url: result.url,
                }),
                now.toISOString(),
                now.toISOString(),
            ]
        );

        return { success: true, segmentId };
    } catch (error: any) {
        logger.error('Failed to add discovery result to notebook:', error);
        return { success: false, error: error.message || 'Failed to save discovery result' };
    }
}

/**
 * Fetch a discovery result by source and ID
 * This is a helper function that retrieves cached results
 */
async function getDiscoveryResult(
    source: "pubmed" | "clinical-trials" | "cochrane",
    documentId: string
): Promise<any> {
    try {
        // In a real implementation, this would fetch from cache or API
        // For now, query from research_ingestion_segments if it exists
        const segments = await db.query(
            `SELECT content FROM research_ingestion_segments 
             WHERE discoveryId = ? AND discoverySource = ? LIMIT 1`,
            [documentId, source]
        );

        if (segments.length > 0) {
            return JSON.parse(segments[0].content as string);
        }

        // Fallback: return minimal result
        return {
            title: documentId,
            authors: [],
            journal: '',
            url: '',
            [source === 'pubmed' ? 'pmid' : source === 'clinical-trials' ? 'nctId' : 'cochID']: documentId,
        };
    } catch (error: any) {
        logger.error('Failed to fetch discovery result:', error);
        throw error;
    }
}

/**
 * Get all notebooks for the current user
 */
export async function getNotebooks(): Promise<Notebook[]> {
    try {
        const notebooks = await db.query(
            `SELECT id, name, description, createdAt, updatedAt,
                    (SELECT COUNT(*) FROM research_ingestion_segments WHERE notebookId = research_notebooks.id) as documentCount
             FROM research_notebooks
             ORDER BY updatedAt DESC`
        );

        return notebooks.map(nb => ({
            id: nb.id as string,
            name: nb.name as string,
            description: nb.description as string | undefined,
            createdAt: new Date(nb.createdAt as string),
            updatedAt: new Date(nb.updatedAt as string),
            documentCount: (nb.documentCount as number) || 0,
        }));
    } catch (error: any) {
        logger.error('Failed to fetch notebooks:', error);
        return [];
    }
}

/**
 * Create a new notebook
 */
export async function createNotebook(
    name: string,
    description?: string
): Promise<Notebook> {
    try {
        const id = crypto.randomUUID();
        const now = new Date();

        await db.execute(
            `INSERT INTO research_notebooks (id, name, description, createdAt, updatedAt)
             VALUES (?, ?, ?, ?, ?)`,
            [id, name, description || null, now.toISOString(), now.toISOString()]
        );

        return {
            id,
            name,
            description,
            createdAt: now,
            updatedAt: now,
            documentCount: 0,
        };
    } catch (error: any) {
        logger.error('Failed to create notebook:', error);
        throw error;
    }
}
