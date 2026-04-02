"use server"

import { NexusProvider } from "@/lib/agent/nexus-provider";
import { logger } from "@/lib/agents/voltagent-config";
import { revalidatePath } from "next/cache";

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
