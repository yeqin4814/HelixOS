import { CompiledGraph } from "@langchain/langgraph";
import { AbstractOrchestrator } from "./abstract-orchestrator";
import { type AgentRunContext } from "../agent-middleware";
import { logger } from "../voltagent-config";

/**
 * GraphOrchestrator — Standardized LangGraph Execution (Finding F3)
 *
 * Specializes AbstractOrchestrator for LangGraph-based agents.
 * Ensures consistent state mapping, check-pointing, and result synthesis
 * across all Helix OS specialist graphs (Quality, Reporting, OMOP).
 */
export abstract class GraphOrchestrator<TState, TResult> extends AbstractOrchestrator<TResult> {
  protected graph: CompiledGraph<any>;

  constructor(graph: CompiledGraph<any>) {
    super();
    this.graph = graph;
  }

  /**
   * Universal execution for LangGraph agents.
   * Leverages compiled graphs with memory savers for thread persistence.
   */
  protected async performWork(ctx: AgentRunContext, threadId: string): Promise<TResult> {
    const initialState = this.mapContextToState(ctx);
    
    logger.info(`[${this.agentName}] INVOKING GRAPH -> Thread: ${threadId}`);
    
    // Invoke graph with persistent thread configuration
    const finalState = await this.graph.invoke(initialState, {
      configurable: {
        thread_id: threadId,
      },
    });

    return this.mapStateToResult(finalState, ctx, threadId);
  }

  /**
   * Map input context to internal graph state
   */
  protected abstract mapContextToState(ctx: AgentRunContext): TState;

  /**
   * Extract final result from terminal graph state.
   * `threadId` is the LangGraph checkpoint thread id used for this invocation
   * (not `ctx.requestId`/`ctx.runId`, which are per-request UUIDs).
   */
  protected abstract mapStateToResult(state: TState, ctx: AgentRunContext, threadId: string): TResult;
}
