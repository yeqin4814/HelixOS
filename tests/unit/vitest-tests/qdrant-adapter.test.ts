import { describe, it, expect, vi } from 'vitest';
import { createQdrantAdapter } from '@/packages/core/agents/src/memory/adapters/qdrant-adapter';

describe('qdrant semantic adapter', () => {
  it('embeds and upserts memory nodes to qdrant', async () => {
    const mockUpsert = vi.fn().mockResolvedValue(undefined);
    const mockEmbed = vi.fn().mockResolvedValue(new Array(1536).fill(0.1));

    const qdrantClient = { upsert: mockUpsert, search: vi.fn(), delete: vi.fn() };
    const embeddingClient = { embed: mockEmbed };

    const adapter = createQdrantAdapter(qdrantClient, embeddingClient);

    const result = await adapter.upsertMemoryNode({
      tenantId: 'tenant_a',
      idempotencyKey: 'k1',
      nodeType: 'finding',
      label: 'Safety Signal',
      content: 'Adverse event detected in study cohort',
    });

    expect(mockEmbed).toHaveBeenCalledWith('Adverse event detected in study cohort');
    expect(mockUpsert).toHaveBeenCalled();
    const [collectionName, points] = mockUpsert.mock.calls[0];
    expect(collectionName).toContain('tenant_a');
    expect(points[0].id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(points[0].vector).toHaveLength(1536);
    expect(result.memoryId).toBe('k1');
  });

  it('performs vector search with tenant isolation', async () => {
    const mockSearch = vi.fn().mockResolvedValue([
      {
        id: 'r1',
        score: 0.95,
        payload: { label: 'Signal 1', content: 'Adverse event' },
      },
    ]);
    const mockEmbed = vi.fn().mockResolvedValue(new Array(1536).fill(0.2));

    const qdrantClient = { upsert: vi.fn(), search: mockSearch, delete: vi.fn() };
    const embeddingClient = { embed: mockEmbed };

    const adapter = createQdrantAdapter(qdrantClient, embeddingClient);

    const result = await adapter.searchMemory({
      tenantId: 'tenant_a',
      query: 'adverse event signal',
      topK: 5,
    });

    expect(mockSearch).toHaveBeenCalled();
    const [collectionName] = mockSearch.mock.calls[0];
    expect(collectionName).toContain('tenant_a');
    expect(result.results).toHaveLength(1);
    expect(result.results[0].score).toBe(0.95);
  });

  it('normalizes collection names for multi-tenant', async () => {
    const mockEmbed = vi.fn().mockResolvedValue(new Array(1536).fill(0));
    const mockUpsert = vi.fn().mockResolvedValue(undefined);

    const qdrantClient = { upsert: mockUpsert, search: vi.fn(), delete: vi.fn() };
    const embeddingClient = { embed: mockEmbed };

    const adapter = createQdrantAdapter(qdrantClient, embeddingClient);

    // Collection names with special chars should be normalized
    await adapter.upsertMemoryNode({
      tenantId: 'tenant-A@org',
      idempotencyKey: 'k1',
      nodeType: 'finding',
      label: 'Test',
      content: 'Test content',
    });

    const [collectionName] = mockUpsert.mock.calls[0];
    expect(collectionName).toMatch(/^[a-z0-9_]+$/);
  });
});
