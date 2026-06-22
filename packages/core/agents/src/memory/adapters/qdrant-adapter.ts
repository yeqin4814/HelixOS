import type { MemoryGateway, UpsertMemoryInput, SearchMemoryInput } from '../types';
import { createHash } from 'node:crypto';

type QdrantClient = {
  upsert: (collectionName: string, points: any[]) => Promise<any>;
  search: (collectionName: string, vector: number[], limit: number, filters?: any) => Promise<any>;
  delete: (collectionName: string, pointIds: string[]) => Promise<any>;
};

type EmbeddingClient = {
  embed: (text: string) => Promise<number[]>;
};

/**
 * Qdrant semantic vector store adapter for memory gateway.
 * Handles embeddings, vector search, and similarity-based retrieval.
 * Multi-tenant via collection naming: {tenantId}_{storeName}
 */
export function createQdrantAdapter(
  qdrantClient: QdrantClient,
  embeddingClient: EmbeddingClient,
): MemoryGateway {
  const toQdrantPointId = (value: string): string => {
    const hex = createHash('sha256').update(value).digest('hex');
    const base = hex.slice(0, 32).split('');
    base[12] = '4';
    const variant = parseInt(base[16], 16);
    base[16] = ((variant & 0x3) | 0x8).toString(16);
    const normalized = base.join('');
    return `${normalized.slice(0, 8)}-${normalized.slice(8, 12)}-${normalized.slice(12, 16)}-${normalized.slice(16, 20)}-${normalized.slice(20, 32)}`;
  };

  const getCollectionName = (tenantId: string, storeName: string = 'memory'): string => {
    // Normalize to lowercase, replace non-alphanumeric with underscore
    const normalized = `${tenantId}_${storeName}`.toLowerCase().replace(/[^a-z0-9_]/g, '_');
    if (normalized.length === 0) {
      throw new Error('Invalid collection name after normalization');
    }
    return normalized;
  };

  return {
    async upsertMemoryNode(input: UpsertMemoryInput) {
      try {
        const embedding = await embeddingClient.embed(input.content);
        const collectionName = getCollectionName(input.tenantId);

        await qdrantClient.upsert(collectionName, [
          {
            id: toQdrantPointId(input.idempotencyKey),
            vector: embedding,
            payload: {
              nodeType: input.nodeType,
              label: input.label,
              content: input.content,
              metadata: input.metadata || {},
              createdAt: new Date().toISOString(),
            },
          },
        ]);

        return { memoryId: input.idempotencyKey };
      } catch (error) {
        console.error(`[QDRANT] Failed to upsert memory node: ${error}`);
        throw error;
      }
    },

    async searchMemory(input: SearchMemoryInput) {
      try {
        const embedding = await embeddingClient.embed(input.query);
        const collectionName = getCollectionName(input.tenantId);
        const topK = input.topK || 10;

        const results = await qdrantClient.search(collectionName, embedding, topK, input.filters);

        return {
          results: (results || []).map((r: any) => ({
            id: r.id,
            score: r.score,
            ...r.payload,
          })),
        };
      } catch (error) {
        console.error(`[QDRANT] Failed to search memory: ${error}`);
        throw error;
      }
    },

    async traverseMemory() {
      // Qdrant does not support graph traversal natively
      // This is a no-op; graph traversal is handled by Neo4j adapter
      return { path: [] };
    },

    async recordDecision() {
      // Qdrant is semantic store; decision recording is handled by PostgreSQL
    },

    async getStats() {
      // Qdrant stats would require collection metadata queries
      return { totalNodes: 0, totalEdges: 0 };
    },
  };
}
