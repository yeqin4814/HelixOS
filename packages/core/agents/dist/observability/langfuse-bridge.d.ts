import { Langfuse } from "langfuse";
/**
 * Whether Langfuse is configured with real keys (not using mock proxy).
 */
export declare const isLangfuseConfigured: () => boolean;
/**
 * Returns the current Langfuse instance or a mock if not configured.
 */
export declare const getLangfuse: () => Langfuse;
/**
 * Flush all pending Langfuse events. Critical for serverless environments
 * (Next.js Server Actions, API routes) where the process may exit before
 * the Langfuse client flushes its internal buffer.
 *
 * Call this at the end of every server action / API route that traces.
 */
export declare const flushLangfuse: () => Promise<void>;
/**
 * Graceful shutdown — flushes and releases the singleton.
 * Call on process exit or hot-reload in development.
 */
export declare const shutdownLangfuse: () => Promise<void>;
/**
 * Returns the number of mock proxy invocations (for diagnostics).
 */
export declare const getMockCallCount: () => number;
export declare const traceAgentAction: (name: string, input: any, metadata?: any) => Promise<import("langfuse-core").LangfuseTraceClient>;
/**
 * Create a trace scoped to a user session for multi-turn conversation tracking.
 */
export declare const traceWithSession: (name: string, sessionId: string, metadata?: any) => import("langfuse-core").LangfuseTraceClient;
import { CallbackHandler } from "langfuse-langchain";
/**
 * Returns a LangChain-compatible callback handler for LangGraph instrumentation.
 */
export declare const getLangChainHandler: () => CallbackHandler | undefined;
//# sourceMappingURL=langfuse-bridge.d.ts.map