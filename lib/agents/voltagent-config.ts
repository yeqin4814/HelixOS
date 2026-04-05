// =============================================================================
// Provider Configuration Logic
// =============================================================================

import { google } from '@ai-sdk/google';
import { createOpenAI } from '@ai-sdk/openai';

// --- Provider Registry (OCP) ---

export type ProviderId = 'google' | 'openai' | 'ollama' | 'mock';

interface ModelConfig {
    fast: any;
    default: any;
    reasoning: any;
}

const DEFAULT_OLLAMA_BASE_URL = 'https://ollama.clinivisa.com/v1'; // Production Blackwell Gateway
const DEFAULT_OLLAMA_MODEL = 'gemma4-blackwell';
const DEFAULT_OLLAMA_FAST_MODEL = 'gemma4-blackwell';
const DEFAULT_OLLAMA_REASONING_MODEL = 'gemma4-blackwell';

const toProviderId = (value?: string): ProviderId | undefined => {
    const normalized = (value || '').trim().toLowerCase();
    if (normalized === 'google' || normalized === 'openai' || normalized === 'ollama' || normalized === 'mock') {
        return normalized as ProviderId;
    }
    return undefined;
};

const isProviderConfigured = (id: ProviderId): boolean => {
    if (id === 'google') return !!process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    if (id === 'openai') return !!process.env.OPENAI_API_KEY;
    if (id === 'ollama') return true; // Clinivisa endpoint has sensible defaults
    return true; // mock
};

// Low-level provider definitions
const getGoogleProvider = () => google('gemini-1.5-flash');
const getOpenAIProvider = () => createOpenAI({ apiKey: process.env.OPENAI_API_KEY });

const getOllamaProvider = (tier: 'fast' | 'reasoning' | 'default') => {
    let activeBaseUrl = (process.env.OLLAMA_BASE_URL || DEFAULT_OLLAMA_BASE_URL).trim();
    if (!activeBaseUrl.endsWith('/v1')) activeBaseUrl = `${activeBaseUrl}/v1`;

    const clinivisa = createOpenAI({
        name: 'clinivisa',
        baseURL: activeBaseUrl,
        apiKey: 'ollama', // Header placeholder for Clinivisa/Ollama
    });

    // Tiered model selection for Clinivisa
    let modelName = (process.env.OLLAMA_MODEL || DEFAULT_OLLAMA_MODEL).trim();

    if (tier === 'fast') {
        modelName = (process.env.OLLAMA_FAST_MODEL || DEFAULT_OLLAMA_FAST_MODEL).trim();
    } else if (tier === 'reasoning') {
        modelName = (process.env.OLLAMA_REASONING_MODEL || DEFAULT_OLLAMA_REASONING_MODEL).trim();
    }

    // @ts-ignore - Injecting tiered context for DGX Spark Blackwell GPU
    return clinivisa(modelName, {
        headers: {
            'x-num-ctx': '65536', // sm_121 Blackwell high-context window
        }
    });
};

// Strategy Map for Models (DIP/OCP)
const PROVIDER_STRATEGIES: Record<ProviderId, (tier: 'fast' | 'reasoning' | 'default') => any> = {
    google: () => getGoogleProvider(), 
    openai: (tier) => {
        const openai = getOpenAIProvider();
        return tier === 'reasoning' ? openai('gpt-4o') : openai('gpt-4o-mini');
    },
    ollama: (tier) => getOllamaProvider(tier),
    mock: () => getGoogleProvider(), 
};

/**
 * Determine best available provider
 */
const resolveFallbackProviderId = (): ProviderId => {
    const requestedFallback = toProviderId(process.env.LLM_FALLBACK_PROVIDER);
    return requestedFallback || 'ollama';
};

const resolveProviderId = (): ProviderId => {
    const requestedProvider = toProviderId(process.env.LLM_PROVIDER);
    const fallback = resolveFallbackProviderId();

    if (requestedProvider) {
        if (isProviderConfigured(requestedProvider)) return requestedProvider;
        console.warn(`[AGENT WARN] LLM_PROVIDER="${requestedProvider}" is not fully configured. Falling back to "${fallback}".`);
        return fallback;
    }

    if (process.env.NODE_ENV === 'production') return 'ollama';
    if (process.env.GOOGLE_GENERATIVE_AI_API_KEY) return 'google';
    if (process.env.OPENAI_API_KEY) return 'openai';
    return fallback;
};

export const provider = resolveProviderId();
export const fallbackProvider = resolveFallbackProviderId();

/**
 * Initialize the selected provider with tier support
 */
export const getModel = (tier: 'fast' | 'reasoning' | 'default' = 'default') => {
    const strategy = PROVIDER_STRATEGIES[provider] || PROVIDER_STRATEGIES.ollama;
    return strategy(tier);
};

/**
 * Get an embedding model based on the configured provider
 */
export const getEmbeddingModel = () => {
    if (provider === 'openai') {
        const openaiInstance = createOpenAI({ apiKey: process.env.OPENAI_API_KEY });
        return openaiInstance.embedding('text-embedding-3-small');
    }

    if (provider === 'google') {
        return google.embedding('text-embedding-004');
    }

    // Default to Clinivisa/Ollama OpenAI-compatible embeddings
    let activeBaseUrl = (process.env.OLLAMA_BASE_URL || DEFAULT_OLLAMA_BASE_URL).trim();
    if (!activeBaseUrl.endsWith('/v1')) activeBaseUrl = `${activeBaseUrl}/v1`;

    const clinivisa = createOpenAI({
        name: 'clinivisa',
        baseURL: activeBaseUrl,
        apiKey: 'ollama', // Header placeholder
    });

    return clinivisa.embedding(process.env.OLLAMA_EMBEDDING_MODEL || 'nomic-embed-text:latest');
};

// =============================================================================
// Model Exports
// =============================================================================

export const defaultModel = getModel('default');
export const reasoningModel = getModel('reasoning');
export const powerfulModel = getModel('reasoning');
export const fastModel = getModel('fast');
export const largeContextModel = getModel('default');

// =============================================================================
// LangChain Adapters (for LangGraph orchestration)
// =============================================================================

import { ChatOpenAI } from "@langchain/openai";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

/**
 * Returns a LangChain-compatible model instance
 */
export const getLangChainModel = (tier: 'fast' | 'reasoning' | 'default' = 'default') => {
    if (provider === 'openai') {
        const modelName = tier === 'reasoning' ? 'gpt-4o' : 'gpt-4o-mini';
        return new ChatOpenAI({
            modelName,
            temperature: agentDefaults.temperature,
            apiKey: process.env.OPENAI_API_KEY,
        });
    }

    if (provider === 'google') {
        return new ChatGoogleGenerativeAI({
            model: "gemini-1.5-flash",
            temperature: agentDefaults.temperature,
            apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
        });
    }
    
    // Default to OpenAI-compatible for Ollama/Clinivisa
    if (provider === 'ollama') {
        let activeBaseUrl = (process.env.OLLAMA_BASE_URL || DEFAULT_OLLAMA_BASE_URL).trim();
        if (!activeBaseUrl.endsWith('/v1')) activeBaseUrl = `${activeBaseUrl}/v1`;
        
        let modelName = (process.env.OLLAMA_MODEL || DEFAULT_OLLAMA_MODEL).trim();
        
        if (tier === 'fast') {
            modelName = (process.env.OLLAMA_FAST_MODEL || DEFAULT_OLLAMA_FAST_MODEL).trim();
        } else if (tier === 'reasoning') {
            modelName = (process.env.OLLAMA_REASONING_MODEL || DEFAULT_OLLAMA_REASONING_MODEL).trim();
        }

        return new ChatOpenAI({
            modelName,
            temperature: agentDefaults.temperature,
            modelKwargs: {
                num_ctx: 65536, // High-fidelity 64k window for Sm_121
            },
            configuration: {
                baseURL: activeBaseUrl,
                apiKey: 'ollama', // Header placeholder for Clinivisa/Ollama
            }
        });
    }

    return null;
};



// =============================================================================
// Logger Configuration
// =============================================================================

export const logger = {
    info: (message: string, ...data: any[]) => {
        if (process.env.NODE_ENV !== 'production') {
            console.log(`[AGENT INFO] ${message}`, ...data);
        }
    },
    warn: (message: string, ...data: any[]) => console.warn(`[AGENT WARN] ${message}`, ...data),
    error: (message: string, ...data: any[]) => console.error(`[AGENT ERROR] ${message}`, ...data),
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
    name: (provider === 'ollama') ? `OpenAI Compatible (${provider})` : (provider === 'mock' ? 'Simulation Mode' : 'Gemini Antigravity Auth'),
    model: (provider === 'ollama') ? (process.env.OLLAMA_MODEL || DEFAULT_OLLAMA_MODEL) : (provider === 'mock' ? 'Rule-Based Engine' : 'Gemini 1.5 Flash'),
    documentation: provider === 'ollama' ? 'https://ollama.com' : 'https://antigravity.google/docs',
    isConfigured: true,
    endpoint: (provider === 'ollama') ? (process.env.OLLAMA_BASE_URL || DEFAULT_OLLAMA_BASE_URL) : 'Cloud',
    fallbackProvider,
};
