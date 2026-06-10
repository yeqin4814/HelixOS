import { GraphOrchestrator } from '../core/graph-orchestrator';
import { type AgentRunContext } from '../agent-middleware';
import { semanticSubAgents } from './sub-agents';
import { logger } from '../voltagent-config';
import { semanticGraph, type SemanticGraphType } from '../orchestration/semantic-graph';

class SemanticOrchestrator extends GraphOrchestrator<SemanticGraphType, any> {
    protected readonly agentId = 'semantic-agent';
    public readonly agentName = 'Semantic Agent';

    constructor() {
        super(semanticGraph);
    }

    public getSubAgents() {
        return semanticSubAgents;
    }

    public readonly purpose = 'Unified cognitive substrate and regulatory memory';
    public readonly version = '3.1.0-GRAPH-HARDENED';

    protected mapContextToState(ctx: AgentRunContext): SemanticGraphType {
        return {
            messages: [],
            requestId: ctx.runId || ctx.requestId,
            request: ctx.request,
            plan: undefined,
            results: {},
            auditTrail: [],
            finalResponse: ''
        } as any;
    }

    protected mapStateToResult(state: SemanticGraphType, ctx: AgentRunContext, threadId: string): any {
        void ctx;
        return {
            text: state.finalResponse || 'Semantic request complete.',
            request: state.request,
            plan: state.plan,
            results: state.results,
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
