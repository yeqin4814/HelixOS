/**
 * Enterprise Embedding Broker
 * Handles abstraction between different embedding models
 */
export declare class EmbeddingBroker {
    /**
     * Generate a single embedding for a string
     */
    static generate(text: string): Promise<number[]>;
    /**
     * Batch generate embeddings
     */
    static generateBatch(texts: string[]): Promise<number[][]>;
    /**
     * Compute cosine similarity between two vectors
     */
    static cosineSimilarity(v1: number[], v2: number[]): number;
}
//# sourceMappingURL=embeddings.d.ts.map