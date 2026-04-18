import { calculatorAgent, forecasterAgent, alerterAgent } from './sub-agents';
import { AbstractOrchestrator } from '../core/abstract-orchestrator';
import { type AgentRunContext } from '../agent-middleware';
import { logger } from '../voltagent-config';

class KPIOrchestrator extends AbstractOrchestrator<any> {
    protected readonly agentId = 'kpi-agent';
    public readonly agentName = 'KPI Agent';

    public getSubAgents() {
        return [calculatorAgent, forecasterAgent, alerterAgent];
    }

    public readonly purpose = 'Tracks governance metrics, generates reports, and provides insights';
    public readonly version = '3.0.0-LANGGRAPH';

    protected async performWork(ctx: AgentRunContext, threadId: string): Promise<any> {
        logger.info(`[${this.agentName}] Pending LangGraph migration — returning stub response`);
        return {
            text: `${this.agentName} is pending migration to LangGraph.`,
            state: {},
            traces: ctx.traces,
            threadId,
        };
    }

    protected handleError(error: any, ctx: AgentRunContext): any {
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
    generateText: (message: string, options: { threadId?: string } = {}) => 
        orchestrator.execute(message, options.threadId)
};
