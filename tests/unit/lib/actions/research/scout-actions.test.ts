import { describe, it, expect } from 'vitest';
import { processScoutFinding } from '@/lib/actions/research/scout-actions';

describe('processScoutFinding', () => {
    const notebookId = 'test-notebook';

    it('should ingest findings with relevance >= 0.70 into foundry', async () => {
        const result = await processScoutFinding(notebookId, { id: 'test-1', relevance: 0.95 });
        expect(result.action).toBe('foundry_ingested');
    });

    it('should still ingest findings with relevance exactly 0.70', async () => {
        const result = await processScoutFinding(notebookId, { id: 'test-2', relevance: 0.70 });
        expect(result.action).toBe('foundry_ingested');
    });

    it('should discard findings with score < 70', async () => {
        const result = await processScoutFinding(notebookId, { id: 'test-3', relevance: 0.50 });
        expect(result.action).toBe('discarded');
    });
});
