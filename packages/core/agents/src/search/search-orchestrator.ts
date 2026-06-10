import { GraphOrchestrator } from '../core/graph-orchestrator';
import { type AgentRunContext } from '../agent-middleware';
import { logger } from '../voltagent-config';
import { HumanMessage } from '@langchain/core/messages';
import { searchGraph, type SearchGraphType } from '../orchestration/search-graph';

class SearchOrchestrator extends GraphOrchestrator<SearchGraphType, any> {
    protected readonly agentId = 'search-agent';
    public readonly agentName = 'Search Agent';

    constructor() {
        super(searchGraph);
    }

    public getSubAgents() {
        return [];
    }

    public readonly purpose = 'Enables asset discovery, semantic search, and cross-catalog federation';
    public readonly version = '3.1.0-GRAPH-HARDENED';

    protected mapContextToState(ctx: AgentRunContext): SearchGraphType {
        return {
            messages: [new HumanMessage(ctx.request)],
            requestId: ctx.runId || ctx.requestId,
            intent: 'unknown',
            results: {},
            auditTrail: []
        } as any;
    }

    protected mapStateToResult(state: SearchGraphType, ctx: AgentRunContext, threadId: string): any {
        void ctx;
        return {
            text: state.finalResponse || 'Search request complete.',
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

const orchestrator = new SearchOrchestrator();

export const searchPlatformOrchestrator: any = {
    name: orchestrator.agentName,
    purpose: orchestrator.purpose,
    version: orchestrator.version,
    getSubAgents: () => orchestrator.getSubAgents(),
    generateText: (message: string, options: { threadId?: string } = {}) => 
        orchestrator.execute(message, options.threadId)
};
