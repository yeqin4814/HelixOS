import { tool } from '@voltagent/core';
import { z } from 'zod';
import { logger } from '../voltagent-config';
/**
 * Open Notebook MCP Connector
 *
 * Provides access to lfnovo/open-notebook for scientific research persistence,
 * RAG-based search, and collaborative protocol development.
 */
const OPEN_NOTEBOOK_MCP_URL = process.env.OPEN_NOTEBOOK_MCP_URL || 'http://100.102.193.58:8001/mcp';
async function callNotebookMcp(name, args) {
    var _a;
    logger.info(`[NOTEBOOK MCP] Calling tool: ${name} with args: ${JSON.stringify(args).substring(0, 100)}...`);
    // We use a simplified fetch here that matches the NexusProvider SSE framing if needed,
    // but since we are in a server action or agent context, we can call it directly.
    // However, the NexusProvider already has the robust framing logic.
    // We'll import it dynamically to avoid circular dependencies if any.
    const { NexusProvider } = await import('@/lib/agent/nexus-provider');
    const nexus = new NexusProvider({ mock: false });
    try {
        const result = await nexus.callNotebookTool(name, args);
        const parsed = JSON.parse(result);
        if (parsed === null || parsed === void 0 ? void 0 : parsed.error) {
            throw new Error(parsed.error.message || parsed.error || 'Unknown MCP error');
        }
        return JSON.stringify((_a = parsed === null || parsed === void 0 ? void 0 : parsed.data) !== null && _a !== void 0 ? _a : parsed);
    }
    catch (error) {
        logger.error(`[NOTEBOOK MCP] Tool ${name} failed: ${error.message}`);
        throw error;
    }
}
export const createNotebook = tool({
    name: 'createNotebook',
    description: 'Creates a new research notebook in the Evidence Center for a specific study.',
    parameters: z.object({
        name: z.string().describe('Title of the notebook (e.g. "Daratumumab RWE Study - Feasibility")'),
        description: z.string().optional().describe('Brief description of the research objective')
    }),
    execute: async ({ name, description }) => {
        const result = await callNotebookMcp('create_notebook', { name, description });
        try {
            const parsed = JSON.parse(result);
            return {
                notebookId: parsed.id || parsed.notebook_id,
                name: parsed.name,
                status: 'created'
            };
        }
        catch (e) {
            return { result, status: 'manual_verification_required' };
        }
    }
});
export const addResearchNote = tool({
    name: 'addResearchNote',
    description: 'Adds a scientific note or observation to a research notebook.',
    parameters: z.object({
        notebookId: z.string().describe('The UUID of the notebook'),
        title: z.string().describe('Title of the note'),
        content: z.string().describe('Markdown content of the research note')
    }),
    execute: async ({ notebookId, title, content }) => {
        const result = await callNotebookMcp('create_note', {
            notebook_id: notebookId,
            title,
            content
        });
        return { result, status: 'note_added' };
    }
});
export const listResearchNotebooks = tool({
    name: 'listResearchNotebooks',
    description: 'Lists all available research notebooks.',
    parameters: z.object({}),
    execute: async () => {
        const result = await callNotebookMcp('list_notebooks', {});
        return { result };
    }
});
export const listResearchNotes = tool({
    name: 'listResearchNotes',
    description: 'Lists all notes within a specific research notebook.',
    parameters: z.object({
        notebookId: z.string().describe('The UUID of the notebook')
    }),
    execute: async ({ notebookId }) => {
        const result = await callNotebookMcp('list_notes', { notebook_id: notebookId });
        return { result };
    }
});
export const getResearchNotebook = tool({
    name: 'getResearchNotebook',
    description: 'Retrieves details about a specific research notebook including its topic summary.',
    parameters: z.object({
        notebookId: z.string().describe('The UUID of the notebook')
    }),
    execute: async ({ notebookId }) => {
        const result = await callNotebookMcp('get_notebook', { notebook_id: notebookId });
        return { result };
    }
});
export const searchResearchNotes = tool({
    name: 'searchResearchNotes',
    description: 'Performs a semantic search across research notes in a notebook.',
    parameters: z.object({
        notebookId: z.string().describe('The UUID of the notebook'),
        query: z.string().describe('Natural language search query')
    }),
    execute: async ({ notebookId, query }) => {
        const result = await callNotebookMcp('search_notes', { notebook_id: notebookId, query });
        return { result };
    }
});
//# sourceMappingURL=notebook-tools.js.map