import type { MemoryGateway, UpsertMemoryInput, SearchMemoryInput } from '../types';

type LegacyClient = {
  callLegacy: (method: string, payload: Record<string, unknown>) => Promise<any>;
};

export function createLegacyUnifiedBrainAdapter(client: LegacyClient): MemoryGateway {
  return {
    async upsertMemoryNode(input: UpsertMemoryInput) {
      const response = await client.callLegacy('upsert_memory_node', input);
      return { memoryId: response.id };
    },

    async searchMemory(input: SearchMemoryInput) {
      const response = await client.callLegacy('search_memory_graph', input);
      return { results: response.results ?? [] };
    },

    async traverseMemory(input) {
      const response = await client.callLegacy('retrieve_with_traversal', input);
      return { path: response.path ?? [] };
    },

    async recordDecision() {
      // Legacy system does not support explicit decision recording
    },

    async getStats() {
      // Legacy system does not expose stats
      return { totalNodes: 0, totalEdges: 0 };
    },
  };
}
