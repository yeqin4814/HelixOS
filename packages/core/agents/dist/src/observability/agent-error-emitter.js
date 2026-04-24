/**
 * Agent Error Emitter — surfaces agent errors instead of swallowing them.
 *
 * Provides error classification, event emission, and recent error history.
 */
// =============================================================================
// Error Classification
// =============================================================================
const TIMEOUT_PATTERNS = /timeout|timed?\s*out/i;
const LLM_PATTERNS = /llm|model|token|rate.?limit|openai|anthropic|completion/i;
const GUARDRAIL_PATTERNS = /guardrail|blocked|violation|policy/i;
export function classifyAgentError(error) {
    const message = error instanceof Error
        ? `${error.name} ${error.message}`
        : String(error);
    if (TIMEOUT_PATTERNS.test(message)) {
        return { errorType: 'timeout', recoverable: true };
    }
    if (LLM_PATTERNS.test(message)) {
        return { errorType: 'llm_error', recoverable: true };
    }
    if (GUARDRAIL_PATTERNS.test(message)) {
        return { errorType: 'guardrail', recoverable: false };
    }
    return { errorType: 'unknown', recoverable: false };
}
// =============================================================================
// AgentErrorEmitter
// =============================================================================
const MAX_RECENT_ERRORS = 100;
export class AgentErrorEmitter {
    constructor() {
        this.errors = [];
        this.callbacks = new Set();
    }
    emit(event) {
        this.errors.push(event);
        if (this.errors.length > MAX_RECENT_ERRORS) {
            this.errors = this.errors.slice(-MAX_RECENT_ERRORS);
        }
        for (const cb of this.callbacks) {
            cb(event);
        }
    }
    onError(callback) {
        this.callbacks.add(callback);
        return () => {
            this.callbacks.delete(callback);
        };
    }
    getRecentErrors(limit) {
        if (limit !== undefined) {
            return this.errors.slice(-limit);
        }
        return [...this.errors];
    }
}
// =============================================================================
// Singleton
// =============================================================================
export const agentErrorEmitter = new AgentErrorEmitter();
//# sourceMappingURL=agent-error-emitter.js.map