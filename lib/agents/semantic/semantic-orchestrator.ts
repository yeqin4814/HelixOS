import { GraphOrchestrator } from '../core/graph-orchestrator';
import { type AgentRunContext } from '../agent-middleware';
import { semanticGraph, type SemanticState } from './semantic-graph';
import { semanticSubAgents } from './sub-agents';

class SemanticOrchestrator extends GraphOrchestrator<SemanticState, any> {
    protected readonly agentId = 'semantic-agent';
    public readonly agentName = 'Semantic Agent';

    constructor() {
        super(semanticGraph);
    }

    protected mapContextToState(ctx: AgentRunContext): SemanticState {
        return {
            query: ctx.request,
            tasks: [],
            rationale: '',
            results: {},
            finalResponse: null
        };
    }

    protected mapStateToResult(state: SemanticState, ctx: AgentRunContext): any {
        return state.finalResponse || { error: "Synthesis failed" };
    }

    public getSubAgents() {
        return semanticSubAgents;
    }

    public readonly purpose = 'Unified cognitive substrate and regulatory memory';
    public readonly version = '3.0.0-GRAPH';

    protected handleError(error: any, ctx: AgentRunContext): any {
        return { status: 'ERROR', message: error.message };
    }
}

const orchestrator = new SemanticOrchestrator();

export const semanticPlatformOrchestrator: any = {
    name: orchestrator.agentName,
    purpose: orchestrator.purpose,
    version: orchestrator.version,
    getSubAgents: () => orchestrator.getSubAgents(),
    generateText: (message: string, options: { threadId?: string } = {}) => 
        orchestrator.execute(message, options.threadId)
};

export const semanticAgent = semanticPlatformOrchestrator;
