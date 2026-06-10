// =============================================================================
// Provider Configuration Logic
// =============================================================================

import { google } from '@ai-sdk/google';
import { createOpenAI } from '@ai-sdk/openai';
import { resolveLocalUrl } from './blackwell-optimize';

// --- Provider Registry (OCP) ---

export type ProviderId = 'google' | 'openai' | 'ollama' | 'mock';

const DEFAULT_OLLAMA_BASE_URL = 'https://ollama.clinivisa.com/v1'; // Production Blackwell Gateway (reasoning tier — Qwen 35B on :11434)
const DEFAULT_OLLAMA_TURBO_URL = 'https://ollama.clinivisa.com/turbo/v1'; // TurboQuant Sidecar
// Fast tier defaults to the reasoning URL for prod safety (Qwen 35B serves all tiers if no dedicated route).
// Set OLLAMA_FAST_URL=http://localhost:11432/v1 (or a dedicated route) to enable Gemma 4 E4B QAT fast-tier llama-server.
const DEFAULT_OLLAMA_FAST_URL = 'https://ollama.clinivisa.com/v1';
const DEFAULT_OLLAMA_MODEL = 'Qwen3.6-35B-A3B-Claude-4.7-Opus-Reasoning-Distilled-APEX-MTP-I-Quality.gguf';
// Fast model defaults to Qwen 35B too (since llama-server ignores `model` and serves whatever is loaded).
// Override with OLLAMA_FAST_MODEL=gemma-4-E4B-it-qat-UD-Q4_K_XL.gguf when routing to the fast server.
const DEFAULT_OLLAMA_FAST_MODEL = 'Qwen3.6-35B-A3B-Claude-4.7-Opus-Reasoning-Distilled-APEX-MTP-I-Quality.gguf';
const DEFAULT_OLLAMA_REASONING_MODEL = 'Qwen3.6-35B-A3B-Claude-4.7-Opus-Reasoning-Distilled-APEX-MTP-I-Quality.gguf';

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
    let activeBaseUrl = resolveLocalUrl((process.env.OLLAMA_BASE_URL || DEFAULT_OLLAMA_BASE_URL).trim());
    
    // Tiered model selection and URL routing
    let modelName = (process.env.OLLAMA_MODEL || DEFAULT_OLLAMA_MODEL).trim();

    if (tier === 'fast') {
        modelName = (process.env.OLLAMA_FAST_MODEL || DEFAULT_OLLAMA_FAST_MODEL).trim();
        // Route to fast-tier llama-server (Gemma 4 E4B on :11432)
        activeBaseUrl = resolveLocalUrl((process.env.OLLAMA_FAST_URL || DEFAULT_OLLAMA_FAST_URL).trim());
    } else if (tier === 'reasoning') {
        modelName = (process.env.OLLAMA_REASONING_MODEL || DEFAULT_OLLAMA_REASONING_MODEL).trim();
        // Route to TurboQuant sidecar if enabled for reasoning
        if (process.env.OLLAMA_TURBO_ENABLED === 'true') {
            activeBaseUrl = (process.env.OLLAMA_TURBO_URL || DEFAULT_OLLAMA_TURBO_URL).trim();
        }
    }

    activeBaseUrl = activeBaseUrl.replace(/\/+$/, ""); // Remove trailing slashes
    if (!activeBaseUrl.endsWith('/v1')) activeBaseUrl = `${activeBaseUrl}/v1`;

    const clinivisa = createOpenAI({
        name: 'clinivisa',
        baseURL: activeBaseUrl,
        apiKey: 'ollama', // Header placeholder for Clinivisa/Ollama
    });

    return clinivisa(modelName);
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

import { getLangfuse, getLangChainHandler } from './observability/langfuse-bridge';

/**
 * Initialize the selected provider with tier support and optional instrumentation.
 */
export const getModel = (tier: 'fast' | 'reasoning' | 'default' = 'default') => {
    const strategy = PROVIDER_STRATEGIES[provider] || PROVIDER_STRATEGIES.ollama;
    return strategy(tier);
};

/**
 * Global wrapper for generateText that adds Langfuse tracing and reasoning capture.
 * Captures: input, output, token usage, reasoning chains, model ID, duration.
 */
import { generateText as originalGenerateText, streamText as originalStreamText } from 'ai';

const TRACE_TRUNCATE = 2000;

export const instrumentedGenerateText = async (args: any): Promise<any> => {
    const lf = getLangfuse();
    const trace = lf.trace({
        name: args.taskName || 'agent-gen',
        sessionId: args.sessionId,
        metadata: { environment: process.env.NODE_ENV },
    });

    const generation = trace.generation({
        name: args.taskName || 'llm-call',
        input: JSON.stringify(args.prompt || args.messages || '').slice(0, TRACE_TRUNCATE),
        model: args.model?.modelId || 'unknown',
    });

    const startTime = Date.now();

    try {
        const result = await originalGenerateText(args);

        // Extract reasoning (Thought)
        const reasoning = (result as any).reasoning || result.text.match(/<thought>([\s\S]*?)<\/thought>/)?.[1];

        generation.end({
            output: result.text.slice(0, TRACE_TRUNCATE),
            usage: result.usage ? {
                input: result.usage.inputTokens,
                output: result.usage.outputTokens,
            } : undefined,
            metadata: {
                reasoning: reasoning?.slice(0, 500),
                modelId: (result as any).modelId,
                durationMs: Date.now() - startTime,
            }
        });

        return result;
    } catch (error: any) {
        generation.end({
            output: error.message,
            metadata: { error: true, durationMs: Date.now() - startTime }
        });
        throw error;
    }
};

/**
 * Global wrapper for streamText that adds Langfuse tracing.
 * Traces the streaming call as a generation event; captures usage on stream completion.
 */
export const instrumentedStreamText = (args: any): any => {
    const lf = getLangfuse();
    const trace = lf.trace({
        name: args.taskName || 'agent-stream',
        sessionId: args.sessionId,
        metadata: { environment: process.env.NODE_ENV },
    });

    const generation = trace.generation({
        name: args.taskName || 'stream-call',
        input: JSON.stringify(args.prompt || args.messages || '').slice(0, TRACE_TRUNCATE),
        model: args.model?.modelId || 'unknown',
    });

    const startTime = Date.now();

    // Inject onFinish callback to capture usage after streaming completes
    const originalOnFinish = args.onFinish;
    const instrumentedArgs = {
        ...args,
        onFinish: (event: any) => {
            generation.end({
                output: '(streamed)',
                usage: event?.usage ? {
                    input: event.usage.inputTokens,
                    output: event.usage.outputTokens,
                } : undefined,
                metadata: {
                    durationMs: Date.now() - startTime,
                },
            });
            // Call original onFinish if user provided one
            originalOnFinish?.(event);
        },
    };

    return originalStreamText(instrumentedArgs);
};


/**
 * Get an embedding model based on the configured provider
 */
export const getEmbeddingModel = () => {
    const embeddingModel = process.env.OLLAMA_EMBEDDING_MODEL || 'nomic-embed-text:latest';

    if (provider === 'openai') {
        const openaiInstance = createOpenAI({ apiKey: process.env.OPENAI_API_KEY });
        return openaiInstance.embedding(process.env.OPENAI_EMBEDDING_MODEL || 'text-embedding-3-small');
    }

    if (provider === 'google') {
        return google.embedding('text-embedding-004');
    }

    // Default to Clinivisa/Ollama OpenAI-compatible embeddings
    let activeBaseUrl = resolveLocalUrl((process.env.OLLAMA_BASE_URL || DEFAULT_OLLAMA_BASE_URL).trim());
    activeBaseUrl = activeBaseUrl.replace(/\/+$/, ""); // Remove trailing slashes
    if (!activeBaseUrl.endsWith('/v1')) activeBaseUrl = `${activeBaseUrl}/v1`;

    const clinivisa = createOpenAI({
        name: 'clinivisa',
        baseURL: activeBaseUrl,
        apiKey: 'ollama', // Header placeholder
    });

    logger.info(`[EMBEDDING] Initializing with model: ${embeddingModel} @ ${activeBaseUrl}`);
    return clinivisa.embedding(embeddingModel);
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
 * Returns a LangChain-compatible model instance for the requested capability tier.
 *
 * **Tiering decision rule (Blackwell GB10 deployment, validated 2026-06):**
 *
 * - `'fast'` → Gemma 4 E4B QAT Q4_K_XL on `:11432`. Use **only** for prompts where
 *   the expected JSON/text output is **< ~50 tokens** (single-field classifiers,
 *   intent routing, boolean gates). Benchmark verdict: at ≥150 output tokens,
 *   fast tier was **0.88× slower** than reasoning tier because Qwen 35B MTP's
 *   speculative decoding outruns Gemma's parameter-count advantage. Below ~50
 *   tokens, the model-load and decode overhead favors fast.
 *
 * - `'reasoning'` → Qwen 35B MTP on `:11434`. **Default choice for synthesis,
 *   decomposition, structured-output graphs, and any `withStructuredOutput`
 *   call with multi-field schemas.** Used by every Bucket A graph
 *   (governance, access, trust, policy, kpi, search, reporting, jarvis, team).
 *
 * - `'default'` → Functionally identical to `'reasoning'` in prod (both resolve to
 *   `OLLAMA_REASONING_MODEL`-ish env path historically). New code should prefer
 *   explicit `'reasoning'` for intent clarity. `'default'` is retained for
 *   backward compatibility only.
 *
 * **Exception:** `marketplace-graph` uses `'fast'` for its tool-routing node
 *   even though the downstream synthesis is longer — the routing prompt itself
 *   is a sub-30-token enum classifier and lives on the user-facing latency
 *   critical path. Do not generalize this exception without re-benchmarking.
 *
 * **When in doubt: pick `'reasoning'`.** The cost difference is marginal on
 * the local Blackwell deployment; the correctness difference (Zod schema
 * compliance, multi-step reasoning) is not.
 *
 * @param tier - `'fast'` for < 50 token outputs, `'reasoning'` for everything
 *   else, `'default'` deprecated (treat as `'reasoning'`).
 * @see scripts/benchmarks/benchmark-governance-tier.ts for the benchmark that
 *   established this rule.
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
        let activeBaseUrl = resolveLocalUrl((process.env.OLLAMA_BASE_URL || DEFAULT_OLLAMA_BASE_URL).trim());

        let modelName = (process.env.OLLAMA_MODEL || DEFAULT_OLLAMA_MODEL).trim();

        if (tier === 'fast') {
            modelName = (process.env.OLLAMA_FAST_MODEL || DEFAULT_OLLAMA_FAST_MODEL).trim();
            // Route to fast-tier llama-server (Gemma 4 E4B on :11432)
            activeBaseUrl = resolveLocalUrl((process.env.OLLAMA_FAST_URL || DEFAULT_OLLAMA_FAST_URL).trim());
        } else if (tier === 'reasoning') {
            modelName = (process.env.OLLAMA_REASONING_MODEL || DEFAULT_OLLAMA_REASONING_MODEL).trim();
        }

        if (!activeBaseUrl.endsWith('/v1')) activeBaseUrl = `${activeBaseUrl}/v1`;

        const handler = getLangChainHandler();
        const callbacks = handler ? [handler] : [];

        logger.info(`[BLACKWELL-INF] Model Init: ${modelName} @ ${activeBaseUrl}`);

        return new ChatOpenAI({
            modelName,
            temperature: agentDefaults.temperature,
            modelKwargs: {
                num_ctx: 65536,
            },
            configuration: {
                baseURL: activeBaseUrl,
                apiKey: 'ollama',
            },
            callbacks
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
