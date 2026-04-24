import { AbstractOrchestrator } from '../core/abstract-orchestrator';
import { logger } from '../voltagent-config';
class InsightsOrchestratorShim extends AbstractOrchestrator {
    constructor() {
        super(...arguments);
        this.agentId = 'insights-agent';
        this.agentName = 'Insights Agent';
        this.purpose = 'Strategic AI Concierge for analytical stencils and on-demand simulations';
        this.version = '3.0.0-LANGGRAPH';
    }
    getSubAgents() {
        return [];
    }
    async performWork(ctx, threadId) {
        logger.info(`[${this.agentName}] Pending LangGraph migration — returning stub response`);
        return {
            text: `${this.agentName} is pending migration to LangGraph.`,
            state: {},
            traces: ctx.traces,
            threadId,
        };
    }
    handleError(error, ctx) {
        logger.error(`[${this.agentName}] Failed: ${error}`);
        return { text: `${this.agentName} encountered an error.`, error: error.message, traces: ctx.traces };
    }
}
const orchestrator = new InsightsOrchestratorShim();
export const insightsPlatformOrchestrator = {
    name: orchestrator.agentName,
    purpose: orchestrator.purpose,
    version: orchestrator.version,
    getSubAgents: () => orchestrator.getSubAgents(),
    generateText: (message, options = {}) => orchestrator.execute(message, options.threadId)
};
/**
 * InsightsOrchestrator Class Wrapper (Legacy/Direct API)
 */
export class InsightsOrchestrator {
    constructor(request) {
        this.request = request;
    }
    async run() {
        try {
            const { runInsightsGraph } = await import('../orchestration/insights-graph');
            return await runInsightsGraph(this.request);
        }
        catch (error) {
            console.error("[INSIGHTS ORCHESTRATOR] Graph failure:", error);
            throw error;
        }
    }
}
//# sourceMappingURL=insights-orchestrator.js.map