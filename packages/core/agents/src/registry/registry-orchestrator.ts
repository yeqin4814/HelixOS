import { GraphOrchestrator } from '../core/graph-orchestrator';
import { type AgentRunContext } from '../agent-middleware';
import { logger } from '../voltagent-config';
import { HumanMessage } from '@langchain/core/messages';
import { registryGraph, type RegistryGraphType } from '../orchestration/registry-graph';

class RegistryOrchestrator extends GraphOrchestrator<RegistryGraphType, any> {
    protected readonly agentId = 'registry-agent';
    public readonly agentName = 'Registry Agent';

    constructor() {
        super(registryGraph);
    }

    public getSubAgents() {
        return [];
    }

    public readonly purpose = 'AI Model Registry Concierge for search and benchmarking';
    public readonly version = '3.1.0-GRAPH-HARDENED';

    protected mapContextToState(ctx: AgentRunContext): RegistryGraphType {
        return {
            messages: [new HumanMessage(ctx.request)],
            requestId: ctx.runId || ctx.requestId,
            intent: 'unknown',
            results: {},
            auditTrail: [],
            models: [],
            finalResponse: ''
        } as any;
    }

    protected mapStateToResult(state: RegistryGraphType, ctx: AgentRunContext, threadId: string): any {
        void ctx;
        return {
            text: state.finalResponse || 'Registry request complete.',
            results: state.results,
            models: state.models,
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
