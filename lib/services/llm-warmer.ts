/**
 * LLM Background Warmer Service
 * 
 * Prevents cold-start penalties by sending periodic low-token heartbeats
 * to the Clinivisa LLM endpoint.
 */

const DEFAULT_BASE_URL = 'https://clinivisa.com/v1';

export const llmWarmerService = {
    /**
     * Send a minimal request to a model to ensure residency in GPU memory
     */
    warmModel: async (modelId: string, baseUrl?: string): Promise<{ success: boolean; latency: number }> => {
        const base = (baseUrl || process.env.OLLAMA_BASE_URL || DEFAULT_BASE_URL).trim();
        const endpoint = base.endsWith('/v1') ? `${base}/chat/completions` : `${base}/v1/chat/completions`;

        const startTime = Date.now();
        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer ollama'
                },
                body: JSON.stringify({
                    model: modelId,
                    messages: [{ role: 'user', content: ' ' }],
                    max_tokens: 1,
                    stream: false,
                    // If the server is Ollama-based, this header/param helps maintain residency
                    keep_alive: "1h"
                })
            });

            const duration = Date.now() - startTime;

            if (!response.ok) {
                console.warn(`[Warmer] Failed to warm ${modelId}: ${response.status}`);
                return { success: false, latency: duration };
            }

            console.log(`[Warmer] Successfully warmed ${modelId} in ${duration}ms`);
            return { success: true, latency: duration };
        } catch (error) {
            console.error(`[Warmer] Fatal error warming ${modelId}:`, error);
            return { success: false, latency: Date.now() - startTime };
        }
    },

    /**
     * Warm all critical tiers
     */
    warmAll: async () => {
        const models = ['qwen3.5:9b', 'qwen3.5:35b'];
        return Promise.all(models.map(m => llmWarmerService.warmModel(m)));
    }
};
