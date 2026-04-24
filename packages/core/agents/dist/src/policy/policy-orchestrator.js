import { AbstractOrchestrator } from '../core/abstract-orchestrator';
import { sentinelAgent, enforcerAgent, codifierAgent } from './sub-agents';
import { logger } from '../voltagent-config';
class PolicyOrchestrator extends AbstractOrchestrator {
    constructor() {
        super(...arguments);
        this.agentId = 'policy-agent';
        this.agentName = 'Policy Agent';
        this.purpose = 'Manages policy lifecycle, compliance monitoring, and automated enforcement';
        this.version = '3.0.0-LANGGRAPH';
    }
    getSubAgents() {
        return [sentinelAgent, enforcerAgent, codifierAgent];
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
const orchestrator = new PolicyOrchestrator();
export const policyPlatformOrchestrator = {
    name: orchestrator.agentName,
    purpose: orchestrator.purpose,
    version: orchestrator.version,
    getSubAgents: () => orchestrator.getSubAgents(),
    generateText: (message, options = {}) => orchestrator.execute(message, options.threadId)
};
//# sourceMappingURL=policy-orchestrator.js.map