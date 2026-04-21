import { GraphOrchestrator } from '../core/graph-orchestrator';
import { type AgentRunContext } from '../agent-middleware';
import { insightsGraph, type InsightsState } from './insights-graph';

class InsightsOrchestratorShim extends GraphOrchestrator<InsightsState, any> {
    protected readonly agentId = 'insights-agent';
    public readonly agentName = 'Insights Agent';

    constructor() {
        super(insightsGraph);
    }

    protected mapContextToState(ctx: AgentRunContext): InsightsState {
        return {
            query: ctx.request,
            intent: 'unknown',
            narrative: '',
            finalResponse: null
        };
    }

    protected mapStateToResult(state: InsightsState, ctx: AgentRunContext): any {
        return state.finalResponse || { error: "Synthesis failed" };
    }

    public getSubAgents() {
        return [];
    }

    public readonly purpose = 'Strategic AI Concierge for analytical stencils and on-demand simulations';
    public readonly version = '3.0.0-GRAPH';

    protected handleError(error: any, ctx: AgentRunContext): any {
        return { status: 'ERROR', message: error.message };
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
            // Updated to use the new singleton instance for consistency
            return await orchestrator.execute(this.request);
        } catch (error) {
            console.error("[INSIGHTS ORCHESTRATOR] Execution failure:", error);
            throw error;
        }
    }
}
