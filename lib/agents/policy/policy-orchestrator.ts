import { GraphOrchestrator } from '../core/graph-orchestrator';
import { type AgentRunContext } from '../agent-middleware';
import { policyGraph, type PolicyState } from './policy-graph';
import { sentinelAgent, enforcerAgent, codifierAgent } from './sub-agents';

class PolicyOrchestrator extends GraphOrchestrator<PolicyState, any> {
    protected readonly agentId = 'policy-agent';
    public readonly agentName = 'Policy Agent';

    constructor() {
        super(policyGraph);
    }

    protected mapContextToState(ctx: AgentRunContext): PolicyState {
        return {
            query: ctx.request,
            intent: 'unknown',
            results: null,
            finalResponse: null
        };
    }

    protected mapStateToResult(state: PolicyState, ctx: AgentRunContext): any {
        return state.finalResponse || { error: "Synthesis failed" };
    }

    public getSubAgents() {
        return [sentinelAgent, enforcerAgent, codifierAgent];
    }

    public readonly purpose = 'Manages policy lifecycle, compliance monitoring, and automated enforcement';
    public readonly version = '3.0.0-GRAPH';

    protected handleError(error: any, ctx: AgentRunContext): any {
        return { status: 'ERROR', message: error.message };
    }
}

const orchestrator = new PolicyOrchestrator();

export const policyPlatformOrchestrator: any = {
    name: orchestrator.agentName,
    purpose: orchestrator.purpose,
    version: orchestrator.version,
    getSubAgents: () => orchestrator.getSubAgents(),
    generateText: (message: string, options: { threadId?: string } = {}) => 
        orchestrator.execute(message, options.threadId)
};
