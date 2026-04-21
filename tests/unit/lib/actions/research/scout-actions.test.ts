import { describe, it, expect } from 'vitest';
import { processScoutFinding } from '@/lib/actions/research/scout-actions';

describe('processScoutFinding', () => {
    it('should auto-ingest findings with score > 90', async () => {
        const result = await processScoutFinding({ id: 'test-1', relevance: 0.95 });
        expect(result.action).toBe('auto_ingested');
    });

    it('should triage findings with score between 70 and 90', async () => {
        const result = await processScoutFinding({ id: 'test-2', relevance: 0.85 });
        expect(result.action).toBe('triaged');
    });

    it('should discard findings with score < 70', async () => {
        const result = await processScoutFinding({ id: 'test-3', relevance: 0.50 });
        expect(result.action).toBe('discarded');
    });
});
