/**
 * Timeout utilities for agent dispatch and graph-level operations.
 * Issues #23 and #40: Add per-call and graph-level timeouts.
 */
export declare class TimeoutError extends Error {
    readonly code = "BLACKWELL_INFERENCE_TIMEOUT";
    constructor(label: string, ms: number);
}
/**
 * Race a promise against a timeout. Rejects with TimeoutError if the timeout fires first.
 */
export declare function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T>;
/**
 * Graph-level timeout wrapper for LangGraph invocations.
 */
export declare function graphTimeout<T>(promise: Promise<T>, ms: number): Promise<T>;
//# sourceMappingURL=timeout-utils.d.ts.map