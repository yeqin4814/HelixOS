import { IVectorStore, VectorDocument, VectorSearchParams, VectorSearchResult } from './types';
import { EmbeddingBroker } from './embeddings';

/**
 * High-Performance Memory Vector Store
 * Used for local development and small-scale concept caching in the Enterprise Agentic Layer.
 */
export class MemoryVectorStore implements IVectorStore {
    private storage: Map<string, VectorDocument> = new Map();

    async upsert(documents: VectorDocument[]): Promise<void> {
        for (const doc of documents) {
            this.storage.set(doc.id, doc);
        }
    }

    async search(params: VectorSearchParams): Promise<VectorSearchResult[]> {
        const { vector, query, limit = 5, minScore = 0.7 } = params;
        
        let searchVector = vector;
        if (!searchVector && query) {
            searchVector = await EmbeddingBroker.generate(query);
        }

        if (!searchVector) {
            throw new Error("Either vector or query must be provided for RAG search.");
        }

        const results: VectorSearchResult[] = [];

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

    async delete(ids: string[]): Promise<void> {
        for (const id of ids) {
            this.storage.delete(id);
        }
    }

    async clear(namespace?: string): Promise<void> {
        void namespace;
        this.storage.clear();
    }
}

// Global instance for simple singleton usage
export const localVectorStore = new MemoryVectorStore();
