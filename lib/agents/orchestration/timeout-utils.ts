/**
 * Timeout utilities for agent dispatch and graph-level operations.
 * Issues #23 and #40: Add per-call and graph-level timeouts.
 */

export class TimeoutError extends Error {
    public readonly code = 'BLACKWELL_INFERENCE_TIMEOUT';

    constructor(label: string, ms: number) {
        super(`Timeout after ${ms}ms: ${label}`);
        this.name = 'TimeoutError';
    }
}

/**
 * Race a promise against a timeout. Rejects with TimeoutError if the timeout fires first.
 */
export function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
    return new Promise<T>((resolve, reject) => {
        const timer = setTimeout(() => {
            reject(new TimeoutError(label, ms));
        }, ms);

        promise.then(
            (value) => { clearTimeout(timer); resolve(value); },
            (err) => { clearTimeout(timer); reject(err); },
        );
    });
}

/**
 * Graph-level timeout wrapper for LangGraph invocations.
 */
export function graphTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
    return withTimeout(promise, ms, 'graph-execution');
}
