import { AbstractOrchestrator } from '../core/abstract-orchestrator';
import { logger } from '../voltagent-config';
class SearchOrchestrator extends AbstractOrchestrator {
    constructor() {
        super(...arguments);
        this.agentId = 'search-agent';
        this.agentName = 'Search Agent';
        this.purpose = 'Enables asset discovery, semantic search, and cross-catalog federation';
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
const orchestrator = new SearchOrchestrator();
export const searchPlatformOrchestrator = {
    name: orchestrator.agentName,
    purpose: orchestrator.purpose,
    version: orchestrator.version,
    getSubAgents: () => orchestrator.getSubAgents(),
    generateText: (message, options = {}) => orchestrator.execute(message, options.threadId)
};
//# sourceMappingURL=search-orchestrator.js.map