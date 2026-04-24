import { AbstractOrchestrator } from '../core/abstract-orchestrator';
import { logger } from '../voltagent-config';
class RegistryOrchestrator extends AbstractOrchestrator {
    constructor() {
        super(...arguments);
        this.agentId = 'registry-agent';
        this.agentName = 'Registry Agent';
        this.purpose = 'AI Model Registry Concierge for search and benchmarking';
        this.version = '3.0.0-LANGGRAPH';
    }
    getSubAgents() {
        return [];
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
const orchestrator = new RegistryOrchestrator();
export const registryPlatformOrchestrator = {
    name: orchestrator.agentName,
    purpose: orchestrator.purpose,
    version: orchestrator.version,
    getSubAgents: () => orchestrator.getSubAgents(),
    generateText: (message, options = {}) => orchestrator.execute(message, options.threadId)
};
export const registryAgent = registryPlatformOrchestrator;
//# sourceMappingURL=registry-orchestrator.js.map