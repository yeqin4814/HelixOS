import { gatekeeperAgent, provisionerAgent, reviewerAgent } from './sub-agents';
import { GraphOrchestrator } from '../core/graph-orchestrator';
import { type AgentRunContext } from '../agent-middleware';
import { accessGraph, type AccessState } from './access-graph';

class AccessOrchestrator extends GraphOrchestrator<AccessState, any> {
    protected readonly agentId = 'access-agent';
    public readonly agentName = 'Access Agent';

    constructor() {
        super(accessGraph);
    }

    protected mapContextToState(ctx: AgentRunContext): AccessState {
        return {
            query: ctx.request,
            intent: 'unknown',
            granted: false,
            reason: '',
            scope: [],
            finalResponse: null
        };
    }

    protected mapStateToResult(state: AccessState, ctx: AgentRunContext): any {
        return state.finalResponse || { error: "Synthesis failed" };
    }

    public getSubAgents() {
        return [gatekeeperAgent, provisionerAgent, reviewerAgent];
    }

    public readonly purpose = 'Handles identity and access management across data assets';
    public readonly version = '3.0.0-GRAPH';

    protected handleError(error: any, ctx: AgentRunContext): any {
        return { status: 'ERROR', message: error.message };
    }
}

const orchestrator = new AccessOrchestrator();

export const accessPlatformOrchestrator = {
    name: orchestrator.agentName,
    purpose: orchestrator.purpose,
    version: orchestrator.version,
    getSubAgents: () => orchestrator.getSubAgents(),
    generateText: (message: string, options: { threadId?: string } = {}) => 
        orchestrator.execute(message, options.threadId)
};
