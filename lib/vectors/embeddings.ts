import { embed, embedMany } from 'ai';
import { getEmbeddingModel } from '../agents/voltagent-config';

/**
 * Enterprise Embedding Broker
 * Handles abstraction between different embedding models
 */
export class EmbeddingBroker {

    /**
     * Generate a single embedding for a string
     */
    static async generate(text: string): Promise<number[]> {
        const { embedding } = await embed({
            model: getEmbeddingModel(),
            value: text,
        });
        return embedding;
    }

    /**
     * Batch generate embeddings
     */
    static async generateBatch(texts: string[]): Promise<number[][]> {
        const { embeddings } = await embedMany({
            model: getEmbeddingModel(),
            values: texts,
        });
        return embeddings;
    }

    /**
     * Compute cosine similarity between two vectors
     */
    static cosineSimilarity(v1: number[], v2: number[]): number {
        let dotProduct = 0;
        let mag1 = 0;
        let mag2 = 0;
        for (let i = 0; i < v1.length; i++) {
            dotProduct += v1[i] * v2[i];
            mag1 += v1[i] * v1[i];
            mag2 += v2[i] * v2[i];
        }
        return dotProduct / (Math.sqrt(mag1) * Math.sqrt(mag2));
    }
}
