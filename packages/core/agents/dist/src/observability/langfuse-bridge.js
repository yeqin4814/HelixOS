import { Langfuse } from "langfuse";
/**
 * Langfuse Observability Bridge
 *
 * Provides a unified way to trace AI generations, tool calls, and human-in-the-loop
 * feedback. Automatically handles missing keys in local-only environments.
 *
 * Expansion: Added isConfigured(), flushAll(), strict mode, and session helpers.
 */
// Singleton instance
let langfuseInstance = null;
let mockCallCount = 0;
/**
 * Whether Langfuse is configured with real keys (not using mock proxy).
 */
export const isLangfuseConfigured = () => {
    return !!(process.env.LANGFUSE_PUBLIC_KEY && process.env.LANGFUSE_SECRET_KEY);
};
/**
 * Returns the current Langfuse instance or a mock if not configured.
 */
export const getLangfuse = () => {
    if (langfuseInstance)
        return langfuseInstance;
    const langfusePublicKey = process.env.LANGFUSE_PUBLIC_KEY;
    const langfuseSecretKey = process.env.LANGFUSE_SECRET_KEY;
    const langfuseHost = process.env.LANGFUSE_BASE_URL || "https://cloud.langfuse.com";
    if (langfusePublicKey && langfuseSecretKey) {
        langfuseInstance = new Langfuse({
            publicKey: langfusePublicKey,
            secretKey: langfuseSecretKey,
            baseUrl: langfuseHost,
        });
        console.log("✅ Langfuse instrumentation active");
        return langfuseInstance;
    }
    // Strict mode: throw in development if explicitly requested
    if (process.env.LANGFUSE_STRICT_MODE === 'true') {
        throw new Error("🚫 LANGFUSE_STRICT_MODE is enabled but LANGFUSE_PUBLIC_KEY / LANGFUSE_SECRET_KEY are not set. " +
            "Either set the keys or disable strict mode.");
    }
    // Create a recursive proxy that returns itself for any method call
    // This allows trace().span().generation().update().end() without errors
    const createMock = () => {
        const mock = new Proxy(() => { }, {
            get: (target, prop) => {
                if (prop === 'then')
                    return undefined; // Avoid identifying as a promise
                if (prop === '__isMock')
                    return true;
                return createMock();
            },
            apply: (target, thisArg, argumentsList) => {
                mockCallCount++;
                return createMock();
            }
        });
        return mock;
    };
    if (process.env.NODE_ENV === 'production') {
        console.warn("⚠️ Langfuse keys missing in production environment.");
    }
    return createMock();
};
/**
 * Flush all pending Langfuse events. Critical for serverless environments
 * (Next.js Server Actions, API routes) where the process may exit before
 * the Langfuse client flushes its internal buffer.
 *
 * Call this at the end of every server action / API route that traces.
 */
export const flushLangfuse = async () => {
    if (langfuseInstance) {
        await langfuseInstance.flushAsync();
    }
};
/**
 * Graceful shutdown — flushes and releases the singleton.
 * Call on process exit or hot-reload in development.
 */
export const shutdownLangfuse = async () => {
    if (langfuseInstance) {
        await langfuseInstance.shutdownAsync();
        langfuseInstance = null;
    }
};
/**
 * Returns the number of mock proxy invocations (for diagnostics).
 */
export const getMockCallCount = () => mockCallCount;
// Common instrumentation helpers
export const traceAgentAction = async (name, input, metadata = {}) => {
    const lf = getLangfuse();
    return lf.trace({
        name,
        input,
        metadata: Object.assign(Object.assign({}, metadata), { environment: process.env.NODE_ENV })
    });
};
/**
 * Create a trace scoped to a user session for multi-turn conversation tracking.
 */
export const traceWithSession = (name, sessionId, metadata = {}) => {
    const lf = getLangfuse();
    return lf.trace({
        name,
        sessionId,
        metadata: Object.assign(Object.assign({}, metadata), { environment: process.env.NODE_ENV, stack: 'blackwell-dgx-pod' }),
    });
};
import { CallbackHandler } from "langfuse-langchain";
/**
 * Returns a LangChain-compatible callback handler for LangGraph instrumentation.
 */
export const getLangChainHandler = () => {
    if (!isLangfuseConfigured())
        return undefined;
    return new CallbackHandler({
        // Langfuse LangChain handler automatically uses env vars if configured
        metadata: {
            environment: process.env.NODE_ENV,
            stack: 'blackwell-dgx-pod'
        }
    });
};
//# sourceMappingURL=langfuse-bridge.js.map