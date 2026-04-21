import { GraphOrchestrator } from '../core/graph-orchestrator';
import { type AgentRunContext } from '../agent-middleware';
import { marketplaceGraph, type MarketplaceState } from './marketplace-graph';

class MarketplaceOrchestrator extends GraphOrchestrator<MarketplaceState, any> {
    protected readonly agentId = 'marketplace-agent';
    public readonly agentName = 'Marketplace Agent';

    constructor() {
        super(marketplaceGraph);
    }

    protected mapContextToState(ctx: AgentRunContext): MarketplaceState {
        return {
            query: ctx.request,
            toolName: 'none',
            shouldCall: false,
            toolResults: null,
            finalResponse: null
        };
    }

    protected mapStateToResult(state: MarketplaceState, ctx: AgentRunContext): any {
        return state.finalResponse || { error: "Synthesis failed" };
    }

    public getSubAgents() {
        return [];
    }

    public readonly purpose = 'Strategic Concierge for data asset procurement and fit-for-purpose scoring';
    public readonly version = '3.0.0-GRAPH';

    protected handleError(error: any, ctx: AgentRunContext): any {
        return { status: 'ERROR', message: error.message };
    }
}

const orchestrator = new MarketplaceOrchestrator();

export const marketplacePlatformOrchestrator: any = {
    name: orchestrator.agentName,
    purpose: orchestrator.purpose,
    version: orchestrator.version,
    getSubAgents: () => orchestrator.getSubAgents(),
    generateText: (message: string, options: { threadId?: string } = {}) => 
        orchestrator.execute(message, options.threadId)
};

export const marketplaceAgent = marketplacePlatformOrchestrator;

