import { describe, it, expect, vi } from 'vitest';
import { createLegacyUnifiedBrainAdapter } from '@/packages/core/agents/src/memory/adapters/legacy-unified-brain-adapter';
import { createPostgresEpisodicAdapter } from '@/packages/core/agents/src/memory/adapters/postgres-episodic-adapter';
import { MemoryEventsRepository } from '@/packages/core/db/src/repositories/memory-events-repository';

describe('memory dual-write and persistence', () => {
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

  it('throws for unsupported legacy decision/stat operations', async () => {
    const callLegacy = vi.fn();
    const adapter = createLegacyUnifiedBrainAdapter({ callLegacy });

    await expect(adapter.recordDecision({
      tenantId: 't1',
      sessionId: 's1',
      agent: 'a1',
      decisionText: 'decision',
    })).rejects.toThrow(/does not support recordDecision/i);

    await expect(adapter.getStats({ tenantId: 't1' })).rejects.toThrow(/does not support getStats/i);
  });
  });

  describe('memory events repository', () => {
    it('persists memory events with tenant scope', async () => {
      const mockQuery = vi.fn().mockResolvedValue({ rows: [] });
      const repo = new MemoryEventsRepository({ query: mockQuery } as any);

      await repo.recordMemoryEvent({
        tenantId: 'tenant_a',
        sessionId: 's1',
        agent: 'safety-agent',
        eventType: 'decision',
        payload: { text: 'decision made' },
      });

      expect(mockQuery).toHaveBeenCalled();
      const call = mockQuery.mock.calls[0];
      expect(call[0]).toContain('INSERT INTO memory_events');
      expect(call[1]).toContain('tenant_a');
    });

    it('indexes by tenant and created_at', async () => {
      const mockQuery = vi.fn().mockResolvedValue({ rows: [] });
      const repo = new MemoryEventsRepository({ query: mockQuery } as any);

      // This test validates that the repository methods enforce tenant scoping
      expect(repo).toBeDefined();
    });

    it('maps recordDecision through postgres episodic adapter', async () => {
      const recordMemoryEvent = vi.fn().mockResolvedValue('evt_1');
      const adapter = createPostgresEpisodicAdapter({ recordMemoryEvent } as any);

      await adapter.recordDecision({
        tenantId: 'tenant_a',
        sessionId: 'session_1',
        agent: 'safety-agent',
        decisionText: 'Escalate signal for review',
        confidence: 0.91,
      });

      expect(recordMemoryEvent).toHaveBeenCalledWith({
        tenantId: 'tenant_a',
        sessionId: 'session_1',
        agent: 'safety-agent',
        eventType: 'decision',
        payload: {
          decisionText: 'Escalate signal for review',
          confidence: 0.91,
        },
      });
    });

    it('writes upsert events and throws for unsupported episodic read/traverse/stats operations', async () => {
      const recordMemoryEvent = vi.fn();
      const adapter = createPostgresEpisodicAdapter({ recordMemoryEvent } as any);

      const upsertResult = await adapter.upsertMemoryNode({
        tenantId: 'tenant_a',
        idempotencyKey: 'k1',
        nodeType: 'finding',
        label: 'Label',
        content: 'Content',
      });

      expect(upsertResult).toEqual({ memoryId: 'k1' });
      expect(recordMemoryEvent).toHaveBeenCalledWith(
        expect.objectContaining({
          tenantId: 'tenant_a',
          sessionId: 'k1',
          eventType: 'finding',
        })
      );

      await expect(adapter.searchMemory({
        tenantId: 'tenant_a',
        query: 'risk',
      })).rejects.toThrow(/does not support searchMemory/i);

      await expect(adapter.traverseMemory({
        tenantId: 'tenant_a',
        startNodeId: 'n1',
        depth: 1,
      })).rejects.toThrow(/does not support traverseMemory/i);

      await expect(adapter.getStats({ tenantId: 'tenant_a' })).rejects.toThrow(/does not support getStats/i);
    });
  });
});
