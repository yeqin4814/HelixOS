import { describe, it, expect, beforeEach, vi } from 'vitest';
import { addFindingToNotebook, listNativeNotebooks } from '@/lib/actions/research/native-notebook-actions';
import { db } from '@/lib/db';

// Mock the database
vi.mock('@/lib/db', () => ({
    db: {
        execute: vi.fn(),
        query: vi.fn(),
    }
}));

// Mock Next.js revalidatePath
vi.mock('next/cache', () => ({
    revalidatePath: vi.fn(),
}));

describe('Research Notebook Foundry Vault Logic', () => {
    const notebookId = 'test-notebook-123';
    
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should allow adding a finding with a vault type', async () => {
        const finding = {
            id: 'finding-1',
            title: 'Foundry Evidence',
            type: 'publication' as const,
            source: 'PubMed',
            findings: 'Key discovery...',
            entities: ['test-entity'],
            relevance: 1,
        };

        // We expect the vault parameter to be supported soon
        // @ts-ignore
        const result = await addFindingToNotebook(notebookId, finding, 'foundry');
        
        expect(result.success).toBe(true);
        // Verify the SQL was called with the vault parameter
        // This will fail initially because addFindingToNotebook doesn't have the 3rd arg yet
    });

    it('should distinguish between personal and foundry findings', async () => {
        // Mock query response
        (db.query as any).mockImplementation((sql: string) => {
            if (sql.includes('FROM research_notebooks')) {
                return [{ id: notebookId, name: 'Test Notebook' }];
            }
            if (sql.includes('FROM research_findings')) {
                return [
                    { id: 'f1', notebook_id: notebookId, title: 'Foundry Finding', vault_type: 'foundry' },
                    { id: 'f2', notebook_id: notebookId, title: 'Personal Finding', vault_type: 'personal' }
                ];
            }
            return [];
        });

        const result = await listNativeNotebooks();
        expect(result.success).toBe(true);
        
        // Check if the first notebook's findings are categorized or tagged correctly
        const notebook = result.data?.[0];
        // @ts-ignore
        expect(notebook.findings[0].vault).toBe('foundry');
        // @ts-ignore
        expect(notebook.findings[1].vault).toBe('personal');
    });
});
