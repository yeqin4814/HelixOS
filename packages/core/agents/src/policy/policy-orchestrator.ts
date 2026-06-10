import { GraphOrchestrator } from '../core/graph-orchestrator';
import { type AgentRunContext } from '../agent-middleware';
import { sentinelAgent, enforcerAgent, codifierAgent } from './sub-agents';
import { logger } from '../voltagent-config';
import { HumanMessage } from '@langchain/core/messages';
import { policyGraph, type PolicyGraphType } from '../orchestration/policy-graph';

class PolicyOrchestrator extends GraphOrchestrator<PolicyGraphType, any> {
    protected readonly agentId = 'policy-agent';
    public readonly agentName = 'Policy Agent';

    constructor() {
        super(policyGraph);
    }

    public getSubAgents() {
        return [sentinelAgent, enforcerAgent, codifierAgent];
    }

    public readonly purpose = 'Manages policy lifecycle, compliance monitoring, and automated enforcement';
    public readonly version = '3.1.0-GRAPH-HARDENED';

    protected mapContextToState(ctx: AgentRunContext): PolicyGraphType {
        return {
            messages: [new HumanMessage(ctx.request)],
            requestId: ctx.runId || ctx.requestId,
            intent: 'unknown',
            results: {},
            auditTrail: []
        } as any;
    }

    protected mapStateToResult(state: PolicyGraphType, ctx: AgentRunContext, threadId: string): any {
        void ctx;
        return {
            text: state.finalResponse || 'Policy orchestration complete.',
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

const orchestrator = new PolicyOrchestrator();

export const policyPlatformOrchestrator: any = {
    name: orchestrator.agentName,
    purpose: orchestrator.purpose,
    version: orchestrator.version,
    getSubAgents: () => orchestrator.getSubAgents(),
    generateText: (message: string, options: { threadId?: string } = {}) => 
        orchestrator.execute(message, options.threadId)
};
