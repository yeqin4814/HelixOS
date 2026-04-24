import { AbstractOrchestrator } from "./abstract-orchestrator";
import { logger } from "../voltagent-config";
/**
 * GraphOrchestrator — Standardized LangGraph Execution (Finding F3)
 *
 * Specializes AbstractOrchestrator for LangGraph-based agents.
 * Ensures consistent state mapping, check-pointing, and result synthesis
 * across all Helix OS specialist graphs (Quality, Reporting, OMOP).
 */
export class GraphOrchestrator extends AbstractOrchestrator {
    constructor(graph) {
        super();
        this.graph = graph;
    }
    /**
     * Universal execution for LangGraph agents.
     * Leverages compiled graphs with memory savers for thread persistence.
     */
    async performWork(ctx, threadId) {
        const initialState = this.mapContextToState(ctx);
        logger.info(`[${this.agentName}] INVOKING GRAPH -> Thread: ${threadId}`);
        // Invoke graph with persistent thread configuration
        const finalState = await this.graph.invoke(initialState, {
            configurable: {
                thread_id: threadId,
            },
        });
        return this.mapStateToResult(finalState, ctx);
    }
}
//# sourceMappingURL=graph-orchestrator.js.map