"use server"

import { nexus } from "@/lib/agent/nexus-provider";
import { logger } from "@/packages/core/agents/src/voltagent-config";
import { revalidatePath } from "next/cache";
import { db, ensureResearchSchema } from "@/packages/core/db";
import { v4 as uuidv4 } from 'uuid';
import { 
    Notebook, 
    ResearchIngestionSegment, 
    DiscoverySearchResults, 
    FindingCard, 
    PubMedResult, 
    ClinicalTrialResult, 
    CochraneResult 
} from "@/types/research";
import crypto from "crypto";
import { applyRetentionDecay, detectSupersession } from "./research-scoring";

export type NotebookActionResult<T = unknown> = 
    | { success: true; data: T; error?: never | null }
    | { success: false; data?: never; error: string };

/**
 * Unified parser for Nexus/MCP tool responses to handle varied JSON schemas and string results.
 */
function parseNexusResponse<T = unknown>(nexusResult: unknown, toolName: string): NotebookActionResult<T> {
    let parsed: any = nexusResult;
    
    if (typeof nexusResult === 'string') {
        try {
            parsed = JSON.parse(nexusResult);
        } catch (e) {
            console.warn(`[RESEARCH] ${toolName} result is not JSON, treating as raw:`, nexusResult);
            return { success: true, data: nexusResult as unknown as T };
        }
    }

    // Standard MCP/Nexus envelope handling
    const data = parsed.data !== undefined ? parsed.data : (parsed.result !== undefined ? parsed.result : parsed);
    const success = parsed.success !== undefined ? (!!parsed.success) : true;
    const error = parsed.error || null;

    if (success && !error) {
        return { success: true, data: data as T };
    } else {
        return { success: false, error: error ? String(error) : 'Unknown failure' };
    }
}

export async function createResearchNotebook(title: string, context?: string): Promise<NotebookActionResult<unknown>> {
    logger.info(`[RESEARCH] Creating notebook: ${title}`);
    try {
        const resultString = await nexus.callNotebookTool('create_notebook', { 
            title: title, 
            description: context 
        });
        const result = parseNexusResponse<unknown>(resultString, 'create_notebook');
        
        if (!result.success) {
            logger.warn(`[RESEARCH] Create notebook failed: ${result.error || 'Unknown error'}`);
        }
        revalidatePath('/research-notebook');
        return result;
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        logger.error(`[RESEARCH] Create notebook exception: ${message}`);
        return { success: false, error: message };
    }
}

export async function addResearchNoteAction(notebookId: string, title: string, content: string, source_url?: string): Promise<NotebookActionResult<unknown>> {
    logger.info(`[RESEARCH] Adding note to ${notebookId}: ${title}`);
    try {
        // 1. Fetch existing state to check for contradictions (supersession detection)
        const existingData = await getResearchNotebookAction(notebookId);
        const existingFindings = existingData.success ? ((existingData.data as any)?.findings || []) : [];
        const supersededId = detectSupersession(
            { title, findings: content, entities: [], year: new Date().getFullYear() } as unknown as FindingCard, 
            existingFindings
        );

        // 2. Create the note with lifecycle metadata
        const resultString = await nexus.callNotebookTool('create_note', { 
            notebook_id: notebookId, 
            title, 
            content,
            metadata: { 
                source_url,
                superseded_id: supersededId,
                ingested_at: new Date().toISOString(),
                audit_reason: "Manual addition via Scout UI"
            }
        });
        const result = parseNexusResponse<unknown>(resultString, 'create_note');
        
        if (!result.success) {
            logger.warn(`[RESEARCH] Add note failed for ${notebookId}: ${result.error || 'Unknown error'}`);
        }
        try {
            revalidatePath(`/research-notebook/${notebookId}`);
        } catch (e) {
            console.warn("[RESEARCH] Revalidate failed:", e);
        }
        return result;
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        logger.error(`[RESEARCH] Add note exception: ${message}`);
        return { success: false, error: message };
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
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        logger.error(`[RESEARCH] Search failed: ${message}`);
        throw error;
    }
}

export async function listResearchNotebooksAction(): Promise<NotebookActionResult> {
    try {
        const result = await nexus.callNotebookTool('list_notebooks', {});
        return parseNexusResponse(result, 'list_notebooks');
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        logger.error(`[RESEARCH] List notebooks failed: ${message}`);
        return { success: false, error: message };
    }
}

export async function getResearchNotebookAction(notebookId: string): Promise<NotebookActionResult> {
    try {
        const result = await nexus.callNotebookTool('get_notebook', { notebook_id: notebookId });
        const parsed = parseNexusResponse(result, 'get_notebook');
        
        // Apply Retention Curve / Decay Logic (Wiki v2 pattern)
        if (parsed.success && (parsed.data as any)?.findings) {
            (parsed.data as any).findings = applyRetentionDecay((parsed.data as any).findings);
        }

        return parsed;
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        console.error('Notebook action failure:', { tool: 'get_notebook', args: { notebookId }, error: message })
        return { success: false, error: message || 'Operation failed' }
    }
}

/**
 * Crystallize a discovery mission into a permanent notebook digest.
 * Takes the current mission query and findings, synthesizes a summary, and persists it.
 */
export async function crystallizeMissionAction(notebookId: string, missionQuery: string, findings: FindingCard[]) {
    logger.info(`[RESEARCH] Crystallizing mission: "${missionQuery}" → ${notebookId} (${findings.length} findings)`);
    try {
        const digest = {
            title: `Mission Digest: ${missionQuery}`,
            content: findings.slice(0, 10).map(f => `• [${f.type}] ${f.title} (${f.source}, ${f.year}) — Confidence: ${Math.round((f.analytics?.confidence || f.relevance || 1) * 100)}%`).join('\n'),
            metadata: {
                mission_query: missionQuery,
                finding_count: findings.length,
                crystallized_at: new Date().toISOString(),
                top_entities: [...new Set(findings.flatMap((f: FindingCard) => f.entities || []))].slice(0, 10)
            }
        };

        return await addResearchNoteAction(notebookId, digest.title, digest.content);
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        logger.error(`[RESEARCH] Crystallization failed: ${message}`);
        return { success: false, error: message };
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

        // Import the correct function to add to notebook
        const { addFindingToNotebook } = await import('./native-notebook-actions');
        
        // Convert discovery result to FindingCard format
        const finding: FindingCard = {
            id: documentId,
            title: result.title || `${source} Result ${documentId}`,
            type: source === 'pubmed' ? 'publication' : 'clinical_trial',
            source: source,
            findings: result.abstract || result.summary || result.content || '',
            authors: Array.isArray(result.authors) ? result.authors.join(', ') : (result.authors || ''),
            year: result.publicationYear || result.year || new Date().getFullYear(),
            url: result.url || '',
            entities: result.entities || [],
        } as unknown as FindingCard;

        // Use the native function which properly updates research_findings table
        const nativeResult = await addFindingToNotebook(notebookId, finding);
        
        if (nativeResult.success) {
            return { success: true, segmentId: nativeResult.data?.id };
        } else {
            return { success: false, error: nativeResult.error };
        }
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        logger.error('Failed to add discovery result to notebook:', error);
        return { success: false, error: message || 'Failed to save discovery result' };
    }
}

/**
 * Fetch findings from the Agent Vault (foundry) for a specific notebook.
 */
export async function getFoundryResults(notebookId: string): Promise<DiscoverySearchResults> {
    try {
        const rows = await db.query(
            "SELECT * FROM research_findings WHERE notebook_id = ? AND vault_type = 'foundry' ORDER BY created_at DESC",
            [notebookId]
        ) as any as FindingCard[];

        const results: FindingCard[] = rows.map(f => ({
            id: f.id,
            title: f.title,
            type: f.type || 'publication',
            source: f.source || 'Foundry',
            year: f.year,
            findings: f.findings || '',
            entities: typeof f.entities === 'string' ? JSON.parse(f.entities as any) : (f.entities || []),
            url: f.url,
            vault: 'foundry' as const,
            relevance: 1
        }));

        // Map back to source-specific types for the UI cards
        const pubmed: PubMedResult[] = results
            .filter(r => r.source.toLowerCase() === 'pubmed')
            .map(r => ({
                pmid: r.id,
                title: r.title,
                authors: r.authors ? r.authors.split(', ') : [],
                journal: r.source,
                publicationYear: r.year || new Date().getFullYear(),
                abstract: r.findings,
                url: r.url || '',
                evidenceLevel: 'systematic review' // Default fallback
            }));

        const clinicalTrials: ClinicalTrialResult[] = results
            .filter(r => r.source.toLowerCase() === 'clinical-trials' || r.source.toLowerCase() === 'clinicaltrials.gov')
            .map(r => ({
                nctId: r.id,
                title: r.title,
                status: 'Completed', // Default fallback
                phase: 'Phase 3', // Default fallback
                studyType: 'Interventional',
                conditions: r.entities,
                interventions: [],
                startDate: r.year ? `${r.year}-01-01` : '2024-01-01',
                enrollmentCount: 0,
                url: r.url || '',
                locations: []
            }));

        const cochrane: CochraneResult[] = results
            .filter(r => r.source.toLowerCase() === 'cochrane')
            .map(r => ({
                cochID: r.id,
                title: r.title,
                authors: r.authors ? r.authors.split(', ') : [],
                publicationYear: r.year || new Date().getFullYear(),
                abstract: r.findings,
                studyType: 'Systematic Review',
                outcomes: r.entities,
                url: r.url || ''
            }));

        return {
            results,
            pubmed,
            clinicalTrials,
            cochrane,
            totalResults: results.length,
            searchTime: 0,
            failedSources: []
        };
    } catch (error) {
        logger.error('Failed to fetch foundry results:', error);
        return {
            results: [],
            pubmed: [],
            clinicalTrials: [],
            cochrane: [],
            totalResults: 0,
            searchTime: 0,
            failedSources: []
        };
    }
}

/**
 * Fetch a discovery result by source and ID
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
             WHERE discovery_id = ? AND discovery_source = ? LIMIT 1`,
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
    } catch (error) {
        logger.error('Failed to fetch discovery result:', error);
        throw error;
    }
}

/**
 * Get all notebooks for the current user
 */
export async function getNotebooks(): Promise<Notebook[]> {
    await ensureResearchSchema(db);
    try {
        const notebooks = await db.query(
            `SELECT id, name, description, created_at, updated_at,
                    (SELECT COUNT(*) FROM research_ingestion_segments WHERE notebook_id = research_notebooks.id) as documentCount
             FROM research_notebooks
             ORDER BY updated_at DESC`
        );

        return notebooks.map(nb => ({
            id: nb.id as string,
            name: nb.name as string,
            description: nb.description as string | undefined,
            createdAt: nb.created_at ? new Date(nb.created_at as string) : new Date(),
            updatedAt: nb.updated_at ? new Date(nb.updated_at as string) : new Date(),
            documentCount: (nb.documentCount as number) || 0,
        }));

    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        logger.error('Failed to fetch notebooks:', message);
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
    await ensureResearchSchema(db);
    try {
        const id = uuidv4();
        const now = new Date();

        await db.execute(
            `INSERT INTO research_notebooks (id, name, description, created_at, updated_at)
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
    } catch (error) {
        logger.error('Failed to create notebook:', error);
        throw error;
    }
}
