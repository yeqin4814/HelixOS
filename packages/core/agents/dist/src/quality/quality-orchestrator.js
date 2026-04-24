import { GraphOrchestrator } from '../core/graph-orchestrator';
import { logger } from '../voltagent-config';
import { qualityGraph } from '../orchestration/quality-graph';
import { watchmanOrchestrator } from './watchman-orchestrator';
import { auditorOrchestrator } from './auditor-orchestrator';
import { investigatorOrchestrator } from './investigator-orchestrator';
import { diagnosticianAgent, governorAgent } from './sub-agents';
class QualityOrchestrator extends GraphOrchestrator {
    constructor() {
        super(qualityGraph);
        this.agentId = 'quality-agent';
        this.agentName = 'Quality Agent';
        this.purpose = 'Orchestrates data quality monitoring, validation, anomaly detection, and reporting';
        this.version = '3.1.0-GRAPH-HARDENED';
    }
    getSubAgents() {
        return [watchmanOrchestrator, auditorOrchestrator, investigatorOrchestrator, diagnosticianAgent, governorAgent];
    }
    mapContextToState(ctx) {
        return {
            messages: [],
            requestId: ctx.runId,
            intent: 'unknown',
            results: {},
            auditTrail: []
        };
    }
    mapStateToResult(state, ctx) {
        var _a;
        return {
            text: ((_a = state.assessment) === null || _a === void 0 ? void 0 : _a.recommendation) || "Quality assessment complete.",
            assessment: state.assessment,
            results: state.results,
            auditTrail: state.auditTrail,
            threadId: ctx.runId
        };
    }
    handleError(error, ctx) {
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
    generateText: (message, options = {}) => orchestrator.execute(message, options.threadId)
};
//# sourceMappingURL=quality-orchestrator.js.map