import { describe, it, expect, vi, beforeEach } from 'vitest';
import { addFindingToNotebook, promoteFoundryFinding, listNativeNotebooks } from '@/lib/actions/research/native-notebook-actions';
import { getFoundryResults } from '@/lib/actions/research/notebook-actions';
import { db } from '@/lib/db';

// Mock DB and other dependencies
vi.mock('@/lib/db', () => ({
  db: {
    execute: vi.fn(),
    query: vi.fn(),
  },
}));

vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
}));

describe('Research Notebook Foundry Integration Loop', () => {
  const notebookId = 'test-notebook-123';
  
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should complete the Scout -> Stage -> Promote cycle', async () => {
    // 1. Stage a finding in Foundry (Scout simulation)
    const scoutFinding = {
      id: 'scout-1',
      title: 'Autonomous Discovery',
      type: 'publication' as const,
      source: 'Agent Probe',
      year: 2024,
      findings: 'Found something interesting.',
      entities: [],
      url: 'https://example.com',
      relevance: 0.95
    };

    (db.execute as any).mockResolvedValue({ success: true });
    
    const stageResult = await addFindingToNotebook(notebookId, scoutFinding, 'foundry');
    expect(stageResult.success).toBe(true);
    expect(db.execute).toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO research_findings'),
      expect.arrayContaining(['foundry'])
    );

    // 2. Fetch Foundry Results (Discovery simulation)
    (db.query as any).mockResolvedValue([{
      id: 'scout-1',
      title: 'Autonomous Discovery',
      vault_type: 'foundry',
      source: 'Agent Probe',
      entities: '[]'
    }]);

    const foundryResults = await getFoundryResults(notebookId);
    expect(foundryResults.totalResults).toBe(1);
    expect(foundryResults.results[0].vault).toBe('foundry');

    // 3. Promote Finding (Promotion simulation)
    const promoteResult = await promoteFoundryFinding(notebookId, 'scout-1');
    expect(promoteResult.success).toBe(true);
    expect(db.execute).toHaveBeenCalledWith(
      expect.stringContaining("UPDATE research_findings SET vault_type = 'personal'"),
      ['scout-1', notebookId]
    );
  });
});
