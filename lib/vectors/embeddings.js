import { embed, embedMany } from 'ai';
import { getEmbeddingModel } from "@/packages/core/agents/src/voltagent-config";
/**
 * Enterprise Embedding Broker
 * Handles abstraction between different embedding models
 */
export class EmbeddingBroker {
    /**
     * Generate a single embedding for a string
     */
    static async generate(text) {
        try {
            const { embedding } = await embed({
                model: getEmbeddingModel(),
                value: text,
            });
            return embedding;
        }
        catch (error) {
            const isSafeMode = process.env.EMBEDDING_SAFE_MODE === 'true';
            // Enhanced Error Reporting for Service Outages
            console.error('[EMBEDDING ERROR] Failed to generate embedding.');
            if (error.name === 'AI_RetryError') {
                console.error('  Cause: Provider service is unreachable or returned a malformed response after retries.');
                console.error('  Check: LLM_PROVIDER and OLLAMA_BASE_URL in .env.local');
            }
            if (isSafeMode) {
                console.warn('[EMBEDDING WARN] Safe Mode active. Returning zero-vector fallback (length 1536).');
                return new Array(1536).fill(0);
            }
            throw error;
        }
    }
    /**
     * Batch generate embeddings
     */
    static async generateBatch(texts) {
        const { embeddings } = await embedMany({
            model: getEmbeddingModel(),
            values: texts,
        });
        return embeddings;
    }
    /**
     * Compute cosine similarity between two vectors
     */
    static cosineSimilarity(v1, v2) {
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
//# sourceMappingURL=embeddings.js.map