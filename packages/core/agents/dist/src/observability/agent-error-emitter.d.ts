/**
 * Agent Error Emitter — surfaces agent errors instead of swallowing them.
 *
 * Provides error classification, event emission, and recent error history.
 */
export interface AgentErrorEvent {
    agentId: string;
    agentName: string;
    error: string;
    errorType: 'timeout' | 'llm_error' | 'guardrail' | 'unknown';
    timestamp: number;
    requestId: string;
    recoverable: boolean;
}
type ErrorCallback = (event: AgentErrorEvent) => void;
export declare function classifyAgentError(error: unknown): {
    errorType: AgentErrorEvent['errorType'];
    recoverable: boolean;
};
export declare class AgentErrorEmitter {
    private errors;
    private callbacks;
    emit(event: AgentErrorEvent): void;
    onError(callback: ErrorCallback): () => void;
    getRecentErrors(limit?: number): AgentErrorEvent[];
}
export declare const agentErrorEmitter: AgentErrorEmitter;
export {};
//# sourceMappingURL=agent-error-emitter.d.ts.map