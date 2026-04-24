import { CompiledGraph } from "@langchain/langgraph";
import { AbstractOrchestrator } from "./abstract-orchestrator";
import { type AgentRunContext } from "../agent-middleware";
/**
 * GraphOrchestrator — Standardized LangGraph Execution (Finding F3)
 *
 * Specializes AbstractOrchestrator for LangGraph-based agents.
 * Ensures consistent state mapping, check-pointing, and result synthesis
 * across all Helix OS specialist graphs (Quality, Reporting, OMOP).
 */
export declare abstract class GraphOrchestrator<TState, TResult> extends AbstractOrchestrator<TResult> {
    protected graph: CompiledGraph<any>;
    constructor(graph: CompiledGraph<any>);
    /**
     * Universal execution for LangGraph agents.
     * Leverages compiled graphs with memory savers for thread persistence.
     */
    protected performWork(ctx: AgentRunContext, threadId: string): Promise<TResult>;
    /**
     * Map input context to internal graph state
     */
    protected abstract mapContextToState(ctx: AgentRunContext): TState;
    /**
     * Extract final result from terminal graph state
     */
    protected abstract mapStateToResult(state: TState, ctx: AgentRunContext): TResult;
}
//# sourceMappingURL=graph-orchestrator.d.ts.map