"use server"

import { NexusProvider } from "@/lib/agent/nexus-provider";
import { logger } from "@/lib/agents/voltagent-config";
import { revalidatePath } from "next/cache";

/**
 * Server Actions for Research Notebook (backed by Open Notebook MCP)
 */

const nexus = new NexusProvider({ mock: false });

export async function createResearchNotebook(title: string, context?: string) {
    logger.info(`[RESEARCH] Creating notebook: ${title}`);
    try {
        const result = await nexus.callNotebookTool('create_notebook', { 
            name: title, 
            description: context 
        });
        revalidatePath('/research-notebook');
        return JSON.parse(result);
    } catch (error: any) {
        logger.error(`[RESEARCH] Create notebook failed: ${error.message}`);
        throw error;
    }
}

export async function addResearchNoteAction(notebookId: string, title: string, content: string, source_url?: string) {
    logger.info(`[RESEARCH] Adding note to ${notebookId}: ${title}`);
    try {
        const result = await nexus.callNotebookTool('create_note', { 
            notebook_id: notebookId, 
            title, 
            content,
            metadata: { source_url }
        });
        revalidatePath(`/research-notebook/${notebookId}`);
        return JSON.parse(result);
    } catch (error: any) {
        logger.error(`[RESEARCH] Add note failed: ${error.message}`);
        throw error;
    }
}

export async function searchResearchNotesAction(notebookId: string, query: string) {
    logger.info(`[RESEARCH] Searching in ${notebookId}: ${query}`);
    try {
        const result = await nexus.callNotebookTool('search_notes', { 
            notebook_id: notebookId, 
            query 
        });
        return JSON.parse(result);
    } catch (error: any) {
        logger.error(`[RESEARCH] Search failed: ${error.message}`);
        throw error;
    }
}

export async function listResearchNotebooksAction() {
    try {
        const result = await nexus.callNotebookTool('list_notebooks', {});
        return JSON.parse(result);
    } catch (error: any) {
        logger.error(`[RESEARCH] List notebooks failed: ${error.message}`);
        return [];
    }
}

export async function getResearchNotebookAction(notebookId: string) {
    try {
        const result = await nexus.callNotebookTool('get_notebook', { notebook_id: notebookId });
        return JSON.parse(result);
    } catch (error: any) {
        logger.error(`[RESEARCH] Get notebook failed: ${error.message}`);
        throw error;
    }
}
