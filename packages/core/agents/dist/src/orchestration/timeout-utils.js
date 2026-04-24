/**
 * Timeout utilities for agent dispatch and graph-level operations.
 * Issues #23 and #40: Add per-call and graph-level timeouts.
 */
export class TimeoutError extends Error {
    constructor(label, ms) {
        super(`Timeout after ${ms}ms: ${label}`);
        this.code = 'BLACKWELL_INFERENCE_TIMEOUT';
        this.name = 'TimeoutError';
    }
}
/**
 * Race a promise against a timeout. Rejects with TimeoutError if the timeout fires first.
 */
export function withTimeout(promise, ms, label) {
    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
            reject(new TimeoutError(label, ms));
        }, ms);
        promise.then((value) => { clearTimeout(timer); resolve(value); }, (err) => { clearTimeout(timer); reject(err); });
    });
}
/**
 * Graph-level timeout wrapper for LangGraph invocations.
 */
export function graphTimeout(promise, ms) {
    return withTimeout(promise, ms, 'graph-execution');
}
//# sourceMappingURL=timeout-utils.js.map