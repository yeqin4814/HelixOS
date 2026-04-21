import { GraphOrchestrator } from '../core/graph-orchestrator';
import { type AgentRunContext } from '../agent-middleware';
import { registryGraph, type RegistryState } from './registry-graph';

class RegistryOrchestrator extends GraphOrchestrator<RegistryState, any> {
    protected readonly agentId = 'registry-agent';
    public readonly agentName = 'Registry Agent';

    constructor() {
        super(registryGraph);
    }

    protected mapContextToState(ctx: AgentRunContext): RegistryState {
        return {
            query: ctx.request,
            intent: 'unknown',
            results: null,
            finalResponse: null
        };
    }

    protected mapStateToResult(state: RegistryState, ctx: AgentRunContext): any {
        return state.finalResponse || { error: "Synthesis failed" };
    }

    public getSubAgents() {
        return [];
    }

    public readonly purpose = 'AI Model Registry Concierge for search and benchmarking';
    public readonly version = '3.0.0-GRAPH';

    protected handleError(error: any, ctx: AgentRunContext): any {
        return { status: 'ERROR', message: error.message };
    }
}

const orchestrator = new RegistryOrchestrator();

export const registryPlatformOrchestrator: any = {
    name: orchestrator.agentName,
    purpose: orchestrator.purpose,
    version: orchestrator.version,
    getSubAgents: () => orchestrator.getSubAgents(),
    generateText: (message: string, options: { threadId?: string } = {}) => 
        orchestrator.execute(message, options.threadId)
};

export const registryAgent = registryPlatformOrchestrator;
