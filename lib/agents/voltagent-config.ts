// =============================================================================
// Provider Configuration Logic
// =============================================================================

import { google } from '@ai-sdk/google';
import { createOpenAI } from '@ai-sdk/openai';
import { createOpenAICompatible } from '@ai-sdk/openai-compatible';

// --- Provider Registry (OCP) ---

export type ProviderId = 'google' | 'openai' | 'moonshot' | 'ollama' | 'mock';

interface ModelConfig {
    fast: any;
    default: any;
    reasoning: any;
}

// Low-level provider definitions
const googleProvider = google('gemini-1.5-flash');
const openai = createOpenAI({ apiKey: process.env.OPENAI_API_KEY });
const moonshot = createOpenAICompatible({
    name: 'moonshot',
    baseURL: 'https://api.moonshot.cn/v1',
    headers: { Authorization: `Bearer ${process.env.MOONSHOT_API_KEY}` }
});

const getOllamaProvider = () => {
    let activeBaseUrl = (process.env.OLLAMA_BASE_URL || 'https://clinivisa.com/v1').trim();
    if (!activeBaseUrl.endsWith('/v1')) activeBaseUrl = `${activeBaseUrl}/v1`;

    const ollama = createOpenAI({
        name: 'clinivisa',
        baseURL: activeBaseUrl,
        apiKey: 'ollama',
        headers: { Authorization: 'Bearer ollama' }
    });
    const modelName = (process.env.OLLAMA_MODEL || 'qwen3-coder-next:latest').trim() || 'qwen3-coder-next:latest';
    return ollama(modelName);
};

// Strategy Map for Models (DIP/OCP)
const PROVIDER_STRATEGIES: Record<ProviderId, (tier: 'fast' | 'reasoning' | 'default') => any> = {
    google: () => googleProvider, // Gemini 1.5 Flash is good for everything in this context
    openai: (tier) => tier === 'reasoning' ? openai('gpt-4o') : openai('gpt-4o-mini'),
    moonshot: () => moonshot('moonshot-v1-8k'),
    ollama: () => getOllamaProvider(),
    mock: () => googleProvider, // Fallback for demo
};

/**
 * Determine best available provider
 */
const resolveProviderId = (): ProviderId => {
    if (process.env.LLM_PROVIDER) return process.env.LLM_PROVIDER as ProviderId;
    if (process.env.NODE_ENV === 'production') return 'ollama';
    if (process.env.GOOGLE_GENERATIVE_AI_API_KEY) return 'google';
    if (process.env.OPENAI_API_KEY) return 'openai';
    if (process.env.MOONSHOT_API_KEY) return 'moonshot';
    return 'ollama';
};

export const provider = resolveProviderId();

/**
 * Initialize the selected provider with tier support
 */
export const getModel = (tier: 'fast' | 'reasoning' | 'default' = 'default') => {
    const strategy = PROVIDER_STRATEGIES[provider] || PROVIDER_STRATEGIES.ollama;
    return strategy(tier);
};

// =============================================================================
// Model Exports
// =============================================================================

export const defaultModel = getModel('default');
export const reasoningModel = getModel('reasoning');
export const fastModel = getModel('fast');
export const largeContextModel = getModel('default');

// =============================================================================
// Logger Configuration
// =============================================================================

export const logger = {
    info: (message: string) => {
        if (process.env.NODE_ENV !== 'production') {
            console.log(`[AGENT INFO] ${message}`);
        }
    },
    warn: (message: string) => console.warn(`[AGENT WARN] ${message}`),
    error: (message: string) => console.error(`[AGENT ERROR] ${message}`),
    debug: (message: string) => {
        if (process.env.NODE_ENV !== 'production') {
            console.debug(`[AGENT DEBUG] ${message}`);
        }
    },
};

// =============================================================================
// VoltOps Console Configuration
// =============================================================================

export const voltOpsConfig = {
    enabled: process.env.VOLTAGENT_PUBLIC_KEY ? true : false,
    publicKey: process.env.VOLTAGENT_PUBLIC_KEY,
    secretKey: process.env.VOLTAGENT_SECRET_KEY,
};

// =============================================================================
// Agent Default Settings
// =============================================================================

export const agentDefaults = {
    temperature: 0.7,
    maxSteps: 10,
    maxRetries: 3,
    markdown: true,
};

// =============================================================================
// Provider Info (for UI display)
// =============================================================================

// =============================================================================
// Provider Info (for UI display)
// =============================================================================

export const providerInfo = {
    name: (provider === 'ollama' || provider === 'moonshot') ? `OpenAI Compatible (${provider})` : (provider === 'mock' ? 'Simulation Mode' : 'Gemini Antigravity Auth'),
    model: (provider === 'ollama' || provider === 'moonshot') ? (process.env.OLLAMA_MODEL || 'qwen3-coder-next:latest') : (provider === 'mock' ? 'Rule-Based Engine' : 'Gemini 1.5 Flash'),
    documentation: provider === 'moonshot' ? 'https://platform.moonshot.cn' : (provider === 'ollama' ? 'https://ollama.com' : 'https://antigravity.google/docs'),
    isConfigured: true,
    endpoint: (provider === 'ollama') ? (process.env.OLLAMA_BASE_URL || 'Local') : 'Cloud',
};
