import { AgentRunContext, AgentMiddleware } from '../agent-middleware';
/**
 * Abstract Orchestrator — Unified Run-Context & Middleware Lifecycle (Finding F3)
 *
 * Provides a standardized base for all Helix OS orchestrators (Jarvis, Evidence, etc.)
 * to eliminate state-drift by enforcing a single, immutable run-context
 * that synchronizes telemetry, reasoning traces, and results.
 */
export declare abstract class AbstractOrchestrator<TResult> {
    protected pipeline: AgentMiddleware[];
    protected abstract readonly agentId: string;
    abstract readonly agentName: string;
    constructor(customPipeline?: AgentMiddleware[]);
    /**
     * Unified execution lifecycle following Agno/Microsoft Agent Framework patterns.
     * beforeRun → [Sub-method implementation] → afterRun
     */
    execute(directive: string, threadId?: string): Promise<TResult>;
    /**
     * Concrete work to be implemented by subclasses (e.g. Graph execution, LLM call)
     */
    protected abstract performWork(ctx: AgentRunContext, threadId: string): Promise<TResult>;
    /**
     * Standard error handling and context-awareness during failure
     */
    protected abstract handleError(error: any, ctx: AgentRunContext): TResult;
}
//# sourceMappingURL=abstract-orchestrator.d.ts.map