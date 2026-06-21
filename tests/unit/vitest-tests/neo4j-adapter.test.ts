import { describe, it, expect, vi } from 'vitest';
import { createNeo4jAdapter } from '@/packages/core/agents/src/memory/adapters/neo4j-adapter';

describe('neo4j relationship adapter', () => {
  it('searches graph nodes with tenant isolation', async () => {
    const mockExecuteQuery = vi.fn().mockResolvedValue({
      records: [
        {
          get: (key: string) => {
            const data: Record<string, unknown> = {
              id: 'n1',
              label: 'Safety Finding',
              nodeType: 'finding',
              content: 'Adverse event signal detected',
            };
            return data[key];
          },
        },
      ],
    });

    const driver = {
      executeQuery: mockExecuteQuery,
      verifyConnectivity: vi.fn().mockResolvedValue(undefined),
    };

    const adapter = createNeo4jAdapter(driver);

    const result = await adapter.searchMemory({
      tenantId: 'tenant_a',
      query: 'adverse event',
    });

    expect(mockExecuteQuery).toHaveBeenCalled();
    const queryCall = mockExecuteQuery.mock.calls[0];
    expect(queryCall[1].tenantId).toBe('tenant_a');
    expect(result.results).toHaveLength(1);
    expect(result.results[0].id).toBe('n1');
  });

  it('traverses graph paths with depth limit', async () => {
    const mockExecuteQuery = vi.fn().mockResolvedValue({
      records: [
        {
          get: (key: string) => {
            const data: Record<string, unknown> = {
              pathNodes: [
                { id: 'start', label: 'Decision', nodeType: 'decision' },
                { id: 'mid', label: 'Evidence', nodeType: 'evidence' },
                { id: 'end', label: 'Finding', nodeType: 'finding' },
              ],
            };
            return data[key];
          },
        },
      ],
    });

    const driver = {
      executeQuery: mockExecuteQuery,
      verifyConnectivity: vi.fn().mockResolvedValue(undefined),
    };

    const adapter = createNeo4jAdapter(driver);

    const result = await adapter.traverseMemory({
      tenantId: 'tenant_a',
      startNodeId: 'start',
      depth: 3,
    });

    expect(result.path).toHaveLength(3);
    expect(result.path[0].id).toBe('start');
  });

  it('records decision nodes with tenant and session context', async () => {
    const mockExecuteQuery = vi.fn().mockResolvedValue({
      records: [
        {
          get: (key: string) => {
            const data: Record<string, unknown> = { decisionId: 'd1' };
            return data[key];
          },
        },
      ],
    });

    const driver = {
      executeQuery: mockExecuteQuery,
      verifyConnectivity: vi.fn().mockResolvedValue(undefined),
    };

    const adapter = createNeo4jAdapter(driver);

    await adapter.recordDecision({
      tenantId: 'tenant_a',
      sessionId: 's1',
      agent: 'evidence-agent',
      decisionText: 'Use study X due to signal',
      confidence: 0.92,
    });

    expect(mockExecuteQuery).toHaveBeenCalled();
    const queryCall = mockExecuteQuery.mock.calls[0];
    expect(queryCall[1].tenantId).toBe('tenant_a');
    expect(queryCall[1].sessionId).toBe('s1');
    expect(queryCall[1].confidence).toBe(0.92);
  });

  it('returns stats for tenant graph', async () => {
    const mockExecuteQuery = vi.fn().mockResolvedValue({
      records: [
        {
          get: (key: string) => {
            const data: Record<string, unknown> = {
              totalNodes: 42,
              totalEdges: 87,
            };
            return data[key];
          },
        },
      ],
    });

    const driver = {
      executeQuery: mockExecuteQuery,
      verifyConnectivity: vi.fn().mockResolvedValue(undefined),
    };

    const adapter = createNeo4jAdapter(driver);

    const stats = await adapter.getStats({ tenantId: 'tenant_a' });

    expect(stats.totalNodes).toBe(42);
    expect(stats.totalEdges).toBe(87);
  });
});
