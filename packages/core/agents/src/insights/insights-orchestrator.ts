import { AbstractOrchestrator } from '../core/abstract-orchestrator';
import { type AgentRunContext } from '../agent-middleware';
import { logger } from '../voltagent-config';

class InsightsOrchestratorShim extends AbstractOrchestrator<any> {
    protected readonly agentId = 'insights-agent';
    public readonly agentName = 'Insights Agent';

    public getSubAgents() {
        return [];
    }

    public readonly purpose = 'Strategic AI Concierge for analytical stencils and on-demand simulations';
    public readonly version = '3.0.0-LANGGRAPH';

    protected async performWork(ctx: AgentRunContext, threadId: string): Promise<any> {
        logger.info(`[${this.agentName}] Pending LangGraph migration — returning stub response`);
        return {
            text: `${this.agentName} is pending migration to LangGraph.`,
            state: {},
            traces: ctx.traces,
            threadId,
        };
    }

    protected handleError(error: any, ctx: AgentRunContext): any {
        logger.error(`[${this.agentName}] Failed: ${error}`);
        return { text: `${this.agentName} encountered an error.`, error: error.message, traces: ctx.traces };
    }
}

const orchestrator = new InsightsOrchestratorShim();

export const insightsPlatformOrchestrator: any = {
    name: orchestrator.agentName,
    purpose: orchestrator.purpose,
    version: orchestrator.version,
    getSubAgents: () => orchestrator.getSubAgents(),
    generateText: (message: string, options: { threadId?: string } = {}) => 
        orchestrator.execute(message, options.threadId)
};

/**
 * InsightsOrchestrator Class Wrapper (Legacy/Direct API)
 */
export class InsightsOrchestrator {
    private request: string;

    constructor(request: string) {
        this.request = request;
    }

    async run() {
        try {
            const { runInsightsGraph } = await import('../orchestration/insights-graph');
            return await runInsightsGraph(this.request);
        } catch (error) {
            console.error("[INSIGHTS ORCHESTRATOR] Graph failure:", error);
            throw error;
        }
    }
}
