import { calculatorAgent, forecasterAgent, alerterAgent } from './sub-agents';
import { AbstractOrchestrator } from '../core/abstract-orchestrator';
import { logger } from '../voltagent-config';
class KPIOrchestrator extends AbstractOrchestrator {
    constructor() {
        super(...arguments);
        this.agentId = 'kpi-agent';
        this.agentName = 'KPI Agent';
        this.purpose = 'Tracks governance metrics, generates reports, and provides insights';
        this.version = '3.0.0-LANGGRAPH';
    }
    getSubAgents() {
        return [calculatorAgent, forecasterAgent, alerterAgent];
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
const orchestrator = new KPIOrchestrator();
export const kpiPlatformOrchestrator = {
    name: orchestrator.agentName,
    purpose: orchestrator.purpose,
    version: orchestrator.version,
    getSubAgents: () => orchestrator.getSubAgents(),
    generateText: (message, options = {}) => orchestrator.execute(message, options.threadId)
};
//# sourceMappingURL=kpi-orchestrator.js.map