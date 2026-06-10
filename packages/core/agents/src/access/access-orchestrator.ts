import { gatekeeperAgent, provisionerAgent, reviewerAgent } from './sub-agents';
import { GraphOrchestrator } from '../core/graph-orchestrator';
import { type AgentRunContext } from '../agent-middleware';
import { logger } from '../voltagent-config';
import { HumanMessage } from '@langchain/core/messages';
import { accessGraph, type AccessGraphType } from '../orchestration/access-graph';

class AccessOrchestrator extends GraphOrchestrator<AccessGraphType, any> {
    protected readonly agentId = 'access-agent';
    public readonly agentName = 'Access Agent';

    constructor() {
        super(accessGraph);
    }

    public getSubAgents() {
        return [gatekeeperAgent, provisionerAgent, reviewerAgent];
    }

    public readonly purpose = 'Handles identity and access management across data assets';
    public readonly version = '3.1.0-GRAPH-HARDENED';

    protected mapContextToState(ctx: AgentRunContext): AccessGraphType {
        return {
            messages: [new HumanMessage(ctx.request)],
            requestId: ctx.runId || ctx.requestId,
            intent: 'unknown',
            results: {},
            auditTrail: [],
            finalResponse: ''
        } as any;
    }

    protected mapStateToResult(state: AccessGraphType, ctx: AgentRunContext, threadId: string): any {
        void ctx;
        return {
            text: state.finalResponse || 'Access assessment complete.',
            results: state.results,
            intent: state.intent,
            auditTrail: state.auditTrail,
            threadId,
            state
        };
    }

    protected handleError(error: any, ctx: AgentRunContext): any {
        logger.error(`[${this.agentName}] Failed: ${error}`);
        return {
            text: `${this.agentName} encountered an error during graph execution.`,
            error: error.message,
            traces: ctx.traces,
            status: 'fail'
        };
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
