import { GraphOrchestrator } from '../core/graph-orchestrator';
import { type AgentRunContext } from '../agent-middleware';
import { logger } from '../voltagent-config';
import { qualityGraph, type QualityGraphType } from '../orchestration/quality-graph';
import { watchmanOrchestrator } from './watchman-orchestrator';
import { auditorOrchestrator } from './auditor-orchestrator';
import { investigatorOrchestrator } from './investigator-orchestrator';
import { diagnosticianAgent, governorAgent } from './sub-agents';

class QualityOrchestrator extends GraphOrchestrator<QualityGraphType, any> {
    protected readonly agentId = 'quality-agent';
    public readonly agentName = 'Quality Agent';

    constructor() {
        super(qualityGraph);
    }

    public getSubAgents() {
        return [watchmanOrchestrator, auditorOrchestrator, investigatorOrchestrator, diagnosticianAgent, governorAgent];
    }

    public readonly purpose = 'Orchestrates data quality monitoring, validation, anomaly detection, and reporting';
    public readonly version = '3.1.0-GRAPH-HARDENED';

    protected mapContextToState(ctx: AgentRunContext): QualityGraphType {
        return {
            messages: [],
            requestId: ctx.runId,
            intent: 'unknown',
            results: {},
            auditTrail: []
        } as any;
    }

    protected mapStateToResult(state: QualityGraphType, ctx: AgentRunContext, threadId: string): any {
        void ctx;
        return {
            text: state.assessment?.recommendation || "Quality assessment complete.",
            assessment: state.assessment,
            results: state.results,
            auditTrail: state.auditTrail,
            threadId
        };
    }

    protected handleError(error: any, ctx: AgentRunContext): any {
        void ctx;
        logger.error(`[${this.agentName}] Failed: ${error}`);
        return { 
            text: `${this.agentName} encountered an error during graph execution.`, 
            error: error.message,
            status: 'fail'
        };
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

