import { GraphOrchestrator } from '../core/graph-orchestrator';
import { type AgentRunContext } from '../agent-middleware';
import { logger } from '../voltagent-config';
import { HumanMessage } from '@langchain/core/messages';
import { insightsGraph, type InsightsGraphType } from '../orchestration/insights-graph';

class InsightsOrchestratorShim extends GraphOrchestrator<InsightsGraphType, any> {
    protected readonly agentId = 'insights-agent';
    public readonly agentName = 'Insights Agent';

    constructor() {
        super(insightsGraph);
    }

    public getSubAgents() {
        return [];
    }

    public readonly purpose = 'Strategic AI Concierge for analytical stencils and on-demand simulations';
    public readonly version = '3.1.0-GRAPH-HARDENED';

    protected mapContextToState(ctx: AgentRunContext): InsightsGraphType {
        return {
            messages: [new HumanMessage(ctx.request)],
            requestId: ctx.runId || ctx.requestId,
            intent: 'unknown',
            results: {},
            auditTrail: [],
            finalResponse: ''
        } as any;
    }

    protected mapStateToResult(state: InsightsGraphType, ctx: AgentRunContext, threadId: string): any {
        void ctx;
        return {
            text: state.finalResponse || 'Insights request complete.',
            results: state.results,
            intent: state.intent,
            auditTrail: state.auditTrail,
            threadId,
            state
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
