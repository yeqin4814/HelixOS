import { GraphOrchestrator } from '../core/graph-orchestrator';
import { type AgentRunContext } from '../agent-middleware';
import { logger } from '../voltagent-config';
import { marketplaceGraph, type MarketplaceGraphType } from '../orchestration/marketplace-graph';

class MarketplaceOrchestrator extends GraphOrchestrator<MarketplaceGraphType, any> {
    protected readonly agentId = 'marketplace-agent';
    public readonly agentName = 'Marketplace Agent';

    constructor() {
        super(marketplaceGraph);
    }

    public getSubAgents() {
        return [];
    }

    public readonly purpose = 'Strategic Concierge for data asset procurement and fit-for-purpose scoring';
    public readonly version = '3.1.0-GRAPH-HARDENED';

    protected mapContextToState(ctx: AgentRunContext): MarketplaceGraphType {
        return {
            messages: [],
            requestId: ctx.runId || ctx.requestId,
            request: ctx.request,
            intent: 'unknown',
            assets: [],
            toolResults: [],
            results: {},
            auditTrail: [],
            finalResponse: ''
        } as any;
    }

    protected mapStateToResult(state: MarketplaceGraphType, ctx: AgentRunContext, threadId: string): any {
        void ctx;
        return {
            text: state.finalResponse || 'Marketplace request complete.',
            results: state.results,
            toolResults: state.toolResults,
            assets: state.assets,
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
