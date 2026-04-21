import { GraphOrchestrator } from '../core/graph-orchestrator';
import { type AgentRunContext } from '../agent-middleware';
import { qualityGraph, type QualityState } from './quality-graph';
import { watchmanOrchestrator } from './watchman-orchestrator';
import { auditorOrchestrator } from './auditor-orchestrator';
import { investigatorOrchestrator } from './investigator-orchestrator';
import { diagnosticianAgent, governorAgent } from './sub-agents';

class QualityOrchestrator extends GraphOrchestrator<QualityState, any> {
    protected readonly agentId = 'quality-agent';
    public readonly agentName = 'Quality Agent';

    constructor() {
        super(qualityGraph);
    }

    protected mapContextToState(ctx: AgentRunContext): QualityState {
        return {
            query: ctx.request,
            intent: 'unknown',
            auditResults: null,
            watchmanResults: null,
            finalResponse: null
        };
    }

    protected mapStateToResult(state: QualityState, ctx: AgentRunContext): any {
        return state.finalResponse || { error: "Synthesis failed" };
    }

    public getSubAgents() {
        return [watchmanOrchestrator, auditorOrchestrator, investigatorOrchestrator, diagnosticianAgent, governorAgent];
    }

    public readonly purpose = 'Orchestrates data quality monitoring, validation, anomaly detection, and reporting';
    public readonly version = '3.0.0-GRAPH';

    protected handleError(error: any, ctx: AgentRunContext): any {
        return { status: 'ERROR', message: error.message };
    }
}

const orchestrator = new QualityOrchestrator();

export const qualityPlatformOrchestrator = {
    name: orchestrator.agentName,
    purpose: orchestrator.purpose,
    version: orchestrator.version,
    getSubAgents: () => orchestrator.getSubAgents(),
    generateText: (message: string, options: { threadId?: string } = {}) => 
        orchestrator.execute(message, options.threadId)
};
