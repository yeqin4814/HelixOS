/**
 * LLM Background Warmer Service
 *
 * Prevents cold-start penalties by sending periodic low-token heartbeats
 * to the Clinivisa LLM endpoint.
 */

import { warmModelAction } from "@/lib/actions/llm-warm-action";

const DEFAULT_OLLAMA_MODEL = 'gemma-4:latest'
const DEFAULT_OLLAMA_FAST_MODEL = 'gemma-4:latest'
const DEFAULT_OLLAMA_REASONING_MODEL = 'unsloth/Qwen3.6-35B-A3B-GGUF:UD-Q4_K_M'

function normalizeModelId(modelId: string | undefined) {
    return (modelId || '').trim()
}

export function getWarmModelIds() {
    const configuredModels = [
        normalizeModelId(process.env.OLLAMA_MODEL || DEFAULT_OLLAMA_MODEL),
        normalizeModelId(process.env.OLLAMA_FAST_MODEL || DEFAULT_OLLAMA_FAST_MODEL),
        normalizeModelId(process.env.OLLAMA_REASONING_MODEL || DEFAULT_OLLAMA_REASONING_MODEL),
    ].filter(Boolean)

    return [...new Set(configuredModels)]
}

export const llmWarmerService = {
    /**
     * Send a minimal request to a model via a server action proxy
     */
    warmModel: async (modelId: string): Promise<{ success: boolean; latency: number }> => {
        return warmModelAction(modelId)
    },

    /**
     * Warm the currently active Ollama tiers.
     */
    warmAll: async () => {
        const models = getWarmModelIds()
        return Promise.all(models.map((modelId) => llmWarmerService.warmModel(modelId)))
    },
}
