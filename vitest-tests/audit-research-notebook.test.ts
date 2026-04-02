import { describe, it, expect, vi } from 'vitest';
import { createResearchNotebook, addResearchNoteAction, listResearchNotebooksAction } from '../lib/actions/research/notebook-actions';

// Mock NexusProvider
vi.mock('../lib/agent/nexus-provider', () => {
    return {
        NexusProvider: class {
            callNotebookTool = vi.fn().mockImplementation(async (tool: string, args: any) => {
                if (tool === 'create_notebook') {
                    // Test both 'id' and '_id' extraction
                    return JSON.stringify({ success: true, _id: 'nb_123', title: args.title });
                }
                if (tool === 'list_notebooks') {
                    // Test nested data array
                    return JSON.stringify({ success: true, data: [{ _id: 'nb_123', title: 'Test Notebook' }] });
                }
                if (tool === 'create_note') {
                    // Test deep data object
                    return JSON.stringify({ success: true, data: { data: { id: 'nt_456', title: args.title } } });
                }
                if (tool === 'get_notebook') {
                    // Test raw string response for resilience
                    return "Raw string notebook info";
                }
                return JSON.stringify({ success: false, error: 'Tool not found' });
            });
        }
    };
});

// Mock Next.js revalidatePath
vi.mock('next/cache', () => ({
    revalidatePath: vi.fn()
}));

describe('Research Notebook Audit', () => {
    it('should successfully create a research notebook', async () => {
        const result = await createResearchNotebook('Hardening Test');
        if (!result.success || !result.data) {
            throw new Error(result.error || 'Failed to create notebook');
        }
        expect(result.data.title).toBe('Hardening Test');
    });

    it('should list research notebooks', async () => {
        const result = await listResearchNotebooksAction();
        if (!result.success || !result.data) {
            throw new Error(result.error || 'Failed to list notebooks');
        }
        expect(result.data.length).toBeGreaterThan(0);
    });

    it('should add a research note to a notebook', async () => {
        const result = await addResearchNoteAction('nb_123', 'Key Discovery', 'Mutation detected in BRCA1');
        if (!result.success || !result.data) {
            throw new Error(result.error || 'Failed to add note');
        }
        expect(result.data.data.title).toBe('Key Discovery');
    });
});
