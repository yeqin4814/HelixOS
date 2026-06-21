import { describe, it, expect, vi } from 'vitest';
import { createLegacyUnifiedBrainAdapter } from '@/packages/core/agents/src/memory/adapters/legacy-unified-brain-adapter';

describe('legacy unified brain adapter', () => {
  it('maps upsertMemoryNode to legacy call', async () => {
    const callLegacy = vi.fn().mockResolvedValue({ id: 'm1' });
    const adapter = createLegacyUnifiedBrainAdapter({ callLegacy });
    const result = await adapter.upsertMemoryNode({
      tenantId: 't1',
      idempotencyKey: 'k1',
      nodeType: 'finding',
      label: 'L',
      content: 'C',
    });

    expect(callLegacy).toHaveBeenCalled();
    expect(result.memoryId).toBe('m1');
  });

  it('maps searchMemory to legacy search', async () => {
    const callLegacy = vi.fn().mockResolvedValue({ results: [{ id: 'r1' }] });
    const adapter = createLegacyUnifiedBrainAdapter({ callLegacy });
    const result = await adapter.searchMemory({
      tenantId: 't1',
      query: 'adverse event',
    });

    expect(callLegacy).toHaveBeenCalledWith('search_memory_graph', expect.any(Object));
    expect(result.results).toHaveLength(1);
  });

  it('maps traverseMemory to legacy traversal', async () => {
    const callLegacy = vi.fn().mockResolvedValue({ path: [{ id: 'n1' }, { id: 'n2' }] });
    const adapter = createLegacyUnifiedBrainAdapter({ callLegacy });
    const result = await adapter.traverseMemory({
      tenantId: 't1',
      startNodeId: 'n1',
      depth: 2,
    });

    expect(result.path).toHaveLength(2);
  });
});
