import { gatekeeperAgent, provisionerAgent, reviewerAgent } from './sub-agents';
import { AbstractOrchestrator } from '../core/abstract-orchestrator';
import { logger } from '../voltagent-config';
class AccessOrchestrator extends AbstractOrchestrator {
    constructor() {
        super(...arguments);
        this.agentId = 'access-agent';
        this.agentName = 'Access Agent';
        this.purpose = 'Handles identity and access management across data assets';
        this.version = '3.0.0-LANGGRAPH';
    }
    getSubAgents() {
        return [gatekeeperAgent, provisionerAgent, reviewerAgent];
    }
    async performWork(ctx, threadId) {
        logger.info(`[${this.agentName}] Pending LangGraph migration — returning stub response`);
        return {
            text: `${this.agentName} is pending migration to LangGraph.`,
            state: {},
            traces: ctx.traces,
            threadId,
        };
    }
    handleError(error, ctx) {
        logger.error(`[${this.agentName}] Failed: ${error}`);
        return { text: `${this.agentName} encountered an error.`, error: error.message, traces: ctx.traces };
    }
}
const orchestrator = new AccessOrchestrator();
export const accessPlatformOrchestrator = {
    name: orchestrator.agentName,
    purpose: orchestrator.purpose,
    version: orchestrator.version,
    getSubAgents: () => orchestrator.getSubAgents(),
    generateText: (message, options = {}) => orchestrator.execute(message, options.threadId)
};
//# sourceMappingURL=access-orchestrator.js.map