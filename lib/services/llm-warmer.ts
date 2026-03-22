/**
 * LLM Background Warmer Service
 * 
 * Prevents cold-start penalties by sending periodic low-token heartbeats
 * to the Clinivisa LLM endpoint.
 */

import { warmModelAction } from "@/lib/actions/llm-warm-action";

export const llmWarmerService = {
    /**
     * Send a minimal request to a model via a server action proxy
     */
    warmModel: async (modelId: string): Promise<{ success: boolean; latency: number }> => {
        return warmModelAction(modelId);
    },

    /**
     * Warm all critical tiers
     */
    warmAll: async () => {
        const models = ['qwen3.5:9b', 'nemotron-cascade-2'];
        return Promise.all(models.map(m => llmWarmerService.warmModel(m)));
    }
};
