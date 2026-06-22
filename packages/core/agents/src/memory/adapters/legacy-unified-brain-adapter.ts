import type { MemoryGateway, UpsertMemoryInput, SearchMemoryInput } from '../types';

type LegacyClient = {
  callLegacy: (method: string, payload: Record<string, unknown>) => Promise<any>;
};

export function createLegacyUnifiedBrainAdapter(client: LegacyClient): MemoryGateway {
  return {
    async upsertMemoryNode(input: UpsertMemoryInput) {
      const response = await client.callLegacy('upsert_memory_node', { ...input });
      return { memoryId: response.id };
    },

    async searchMemory(input: SearchMemoryInput) {
      const response = await client.callLegacy('search_memory_graph', { ...input });
      return { results: response.results ?? [] };
    },

    async traverseMemory(input) {
      const response = await client.callLegacy('retrieve_with_traversal', input);
      return { path: response.path ?? [] };
    },

    async recordDecision() {
      throw new Error('Legacy unified brain adapter does not support recordDecision.');
    },

    async getStats() {
      throw new Error('Legacy unified brain adapter does not support getStats.');
    },
  };
}
