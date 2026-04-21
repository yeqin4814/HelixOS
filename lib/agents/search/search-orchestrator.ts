import { GraphOrchestrator } from '../core/graph-orchestrator';
import { type AgentRunContext } from '../agent-middleware';
import { searchGraph, type SearchState } from './search-graph';

class SearchOrchestrator extends GraphOrchestrator<SearchState, any> {
    protected readonly agentId = 'search-agent';
    public readonly agentName = 'Search Agent';

    constructor() {
        super(searchGraph);
    }

    protected mapContextToState(ctx: AgentRunContext): SearchState {
        return {
            query: ctx.request,
            intent: 'unknown',
            results: null,
            finalResponse: null
        };
    }

    protected mapStateToResult(state: SearchState, ctx: AgentRunContext): any {
        return state.finalResponse || { error: "Synthesis failed" };
    }

    public getSubAgents() {
        return [];
    }

    public readonly purpose = 'Enables asset discovery, semantic search, and cross-catalog federation';
    public readonly version = '3.0.0-GRAPH';

    protected handleError(error: any, ctx: AgentRunContext): any {
        return { status: 'ERROR', message: error.message };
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
