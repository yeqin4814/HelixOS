import { calculatorAgent, forecasterAgent, alerterAgent } from './sub-agents';
import { GraphOrchestrator } from '../core/graph-orchestrator';
import { type AgentRunContext } from '../agent-middleware';
import { kpiGraph, type KPIState } from './kpi-graph';

class KPIOrchestrator extends GraphOrchestrator<KPIState, any> {
    protected readonly agentId = 'kpi-agent';
    public readonly agentName = 'KPI Agent';

    constructor() {
        super(kpiGraph);
    }

    protected mapContextToState(ctx: AgentRunContext): KPIState {
        return {
            query: ctx.request,
            intent: 'unknown',
            results: null,
            finalResponse: null
        };
    }

    protected mapStateToResult(state: KPIState, ctx: AgentRunContext): any {
        return state.finalResponse || { error: "Synthesis failed" };
    }

    public getSubAgents() {
        return [calculatorAgent, forecasterAgent, alerterAgent];
    }

    public readonly purpose = 'Tracks governance metrics, generates reports, and provides insights';
    public readonly version = '3.0.0-GRAPH';

    protected handleError(error: any, ctx: AgentRunContext): any {
        return { status: 'ERROR', message: error.message };
    }
}

const orchestrator = new KPIOrchestrator();

export const kpiPlatformOrchestrator = {
    name: orchestrator.agentName,
    purpose: orchestrator.purpose,
    version: orchestrator.version,
    getSubAgents: () => orchestrator.getSubAgents(),
    generateText: (message: string, options: { threadId?: string } = {}) => 
        orchestrator.execute(message, options.threadId)
};
