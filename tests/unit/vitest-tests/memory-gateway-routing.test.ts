import { describe, it, expect, vi } from 'vitest';
import { createMemoryGateway } from '@/packages/core/agents/src/memory/gateway';
import type { MemoryGateway } from '@/packages/core/agents/src/memory/types';

function createStubGateway(label: string): MemoryGateway {
  return {
    upsertMemoryNode: vi.fn().mockResolvedValue({ memoryId: `${label}-upsert` }),
    searchMemory: vi.fn().mockResolvedValue({ results: [{ source: label }] }),
    traverseMemory: vi.fn().mockResolvedValue({ path: [{ source: label }] }),
    recordDecision: vi.fn().mockResolvedValue(undefined),
    getStats: vi.fn().mockResolvedValue({ totalNodes: label.length, totalEdges: 1 }),
  };
}

describe('memory gateway mode routing', () => {
  it('routes all reads and writes to legacy in legacy-only mode', async () => {
    const legacy = createStubGateway('legacy');
    const modern = createStubGateway('modern');
    const gateway = createMemoryGateway({
      mode: 'legacy-only',
      legacy,
      gateway: modern,
    });

    await gateway.upsertMemoryNode({ tenantId: 't1', idempotencyKey: 'k1', nodeType: 'finding', label: 'L', content: 'C' });
    await gateway.searchMemory({ tenantId: 't1', query: 'q' });
    await gateway.traverseMemory({ tenantId: 't1', startNodeId: 'n1' });
    await gateway.recordDecision({ tenantId: 't1', sessionId: 's1', agent: 'a1', decisionText: 'd' });
    await gateway.getStats({ tenantId: 't1' });

    expect(legacy.upsertMemoryNode).toHaveBeenCalledTimes(1);
    expect(legacy.searchMemory).toHaveBeenCalledTimes(1);
    expect(legacy.traverseMemory).toHaveBeenCalledTimes(1);
    expect(legacy.recordDecision).toHaveBeenCalledTimes(1);
    expect(legacy.getStats).toHaveBeenCalledTimes(1);

    expect(modern.upsertMemoryNode).not.toHaveBeenCalled();
    expect(modern.searchMemory).not.toHaveBeenCalled();
    expect(modern.traverseMemory).not.toHaveBeenCalled();
    expect(modern.recordDecision).not.toHaveBeenCalled();
    expect(modern.getStats).not.toHaveBeenCalled();
  });

  it('dual-write mode writes to both and reads from legacy', async () => {
    const legacy = createStubGateway('legacy');
    const modern = createStubGateway('modern');
    const gateway = createMemoryGateway({
      mode: 'dual-write',
      legacy,
      gateway: modern,
    });

    const upsert = await gateway.upsertMemoryNode({
      tenantId: 't1',
      idempotencyKey: 'k1',
      nodeType: 'finding',
      label: 'L',
      content: 'C',
    });
    const search = await gateway.searchMemory({ tenantId: 't1', query: 'q' });
    await gateway.recordDecision({ tenantId: 't1', sessionId: 's1', agent: 'a1', decisionText: 'd' });

    expect(upsert.memoryId).toBe('legacy-upsert');
    expect(search.results[0]?.source).toBe('legacy');
    expect(legacy.upsertMemoryNode).toHaveBeenCalledTimes(1);
    expect(modern.upsertMemoryNode).toHaveBeenCalledTimes(1);
    expect(legacy.recordDecision).toHaveBeenCalledTimes(1);
    expect(modern.recordDecision).toHaveBeenCalledTimes(1);
    expect(legacy.searchMemory).toHaveBeenCalledTimes(1);
    expect(modern.searchMemory).not.toHaveBeenCalled();
  });

  it('routes all reads and writes to gateway in gateway-first mode', async () => {
    const legacy = createStubGateway('legacy');
    const modern = createStubGateway('modern');
    const gateway = createMemoryGateway({
      mode: 'gateway-first',
      legacy,
      gateway: modern,
    });

    await gateway.upsertMemoryNode({ tenantId: 't1', idempotencyKey: 'k1', nodeType: 'finding', label: 'L', content: 'C' });
    await gateway.searchMemory({ tenantId: 't1', query: 'q' });
    await gateway.traverseMemory({ tenantId: 't1', startNodeId: 'n1' });
    await gateway.recordDecision({ tenantId: 't1', sessionId: 's1', agent: 'a1', decisionText: 'd' });
    await gateway.getStats({ tenantId: 't1' });

    expect(modern.upsertMemoryNode).toHaveBeenCalledTimes(1);
    expect(modern.searchMemory).toHaveBeenCalledTimes(1);
    expect(modern.traverseMemory).toHaveBeenCalledTimes(1);
    expect(modern.recordDecision).toHaveBeenCalledTimes(1);
    expect(modern.getStats).toHaveBeenCalledTimes(1);

    expect(legacy.upsertMemoryNode).not.toHaveBeenCalled();
    expect(legacy.searchMemory).not.toHaveBeenCalled();
    expect(legacy.traverseMemory).not.toHaveBeenCalled();
    expect(legacy.recordDecision).not.toHaveBeenCalled();
    expect(legacy.getStats).not.toHaveBeenCalled();
  });

  it('requires gateway adapter for dual-write and gateway-first modes', () => {
    const legacy = createStubGateway('legacy');

    expect(() =>
      createMemoryGateway({
        mode: 'dual-write',
        legacy,
      })
    ).toThrow('gateway adapter is required');

    expect(() =>
      createMemoryGateway({
        mode: 'gateway-first',
        legacy,
      })
    ).toThrow('gateway adapter is required');
  });

  it('rejects reusing the legacy adapter as modern adapter in non-legacy modes', () => {
    const legacy = createStubGateway('legacy');

    expect(() =>
      createMemoryGateway({
        mode: 'dual-write',
        legacy,
        gateway: legacy,
      })
    ).toThrow(/must not reuse legacy adapter/i);
  });
});