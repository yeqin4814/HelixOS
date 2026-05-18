import { EmbeddingBroker } from './embeddings';
/**
 * High-Performance Memory Vector Store
 * Used for local development and small-scale concept caching in the Enterprise Agentic Layer.
 */
export class MemoryVectorStore {
    constructor() {
        this.storage = new Map();
    }
    async upsert(documents) {
        for (const doc of documents) {
            this.storage.set(doc.id, doc);
        }
    }
    async search(params) {
        const { vector, query, limit = 5, minScore = 0.7 } = params;
        let searchVector = vector;
        if (!searchVector && query) {
            searchVector = await EmbeddingBroker.generate(query);
        }
        if (!searchVector) {
            throw new Error("Either vector or query must be provided for RAG search.");
        }
        const results = [];
        for (const doc of this.storage.values()) {
            const score = EmbeddingBroker.cosineSimilarity(searchVector, doc.vector);
            if (score >= minScore) {
                results.push({
                    id: doc.id,
                    score,
                    metadata: doc.metadata,
                    content: doc.content
                });
            }
        }
        return results
            .sort((a, b) => b.score - a.score)
            .slice(0, limit);
    }
    async delete(ids) {
        for (const id of ids) {
            this.storage.delete(id);
        }
    }
    async clear(namespace) {
        void namespace;
        this.storage.clear();
    }
}
// Global instance for simple singleton usage
export const localVectorStore = new MemoryVectorStore();
//# sourceMappingURL=memory-store.js.map