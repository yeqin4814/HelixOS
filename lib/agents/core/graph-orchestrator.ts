import { StateGraph, CompiledGraph } from "@langchain/langgraph";
import { AbstractOrchestrator } from "./abstract-orchestrator";
import { AgentRunContext } from "../agent-middleware";
import { logger } from "../voltagent-config";

/**
 * GraphOrchestrator — LangGraph Integration Base (Post-Mastra Standard)
 * 
 * Implements the AbstractOrchestrator lifecycle using LangGraph StateGraphs.
 * This provides a standardized way to execute complex, cyclic agentic logic
 * while maintaining Helix OS telemetry, middleware, and audit guardrails.
 */
export abstract class GraphOrchestrator<TState extends Record<string, any>, TResult> extends AbstractOrchestrator<TResult> {
    protected graph: any;

    constructor(graph: any) {
        super();
        this.graph = graph;
    }

    /**
     * Executes the compiled LangGraph within the standard orchestrator lifecycle.
     */
    protected async performWork(ctx: AgentRunContext, threadId: string): Promise<TResult> {
        logger.info(`[${this.agentName}] [GRAPH] Executing LangGraph via thread: ${threadId}`);
        
        // Prepare initial state (mapping Context to GraphState)
        const initialState = this.mapContextToState(ctx);
        
        try {
            // Execution with thread isolation for persistent memory if configured
            const resultState = await this.graph.invoke(initialState, {
                configurable: { thread_id: threadId }
            });

            // Update main context with graph trace/results
            ctx.results = resultState;
            
            // Map final graph state back to the expected Result type
            return this.mapStateToResult(resultState, ctx);
        } catch (error) {
            logger.error(`[${this.agentName}] [GRAPH] Execution failed: ${error}`);
            throw error;
        }
    }

    /**
     * Map the Helix AgentRunContext to the specific LangGraph State pattern.
     */
    protected abstract mapContextToState(ctx: AgentRunContext): TState;

    /**
     * Extract the final result from the Graph State.
     */
    protected abstract mapStateToResult(state: TState, ctx: AgentRunContext): TResult;
}
