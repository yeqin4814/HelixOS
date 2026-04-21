import { AbstractOrchestrator } from '../core/abstract-orchestrator';
import { type AgentRunContext } from '../agent-middleware';
import { watchmanOrchestrator } from './watchman-orchestrator';
import { auditorOrchestrator } from './auditor-orchestrator';
import { investigatorOrchestrator } from './investigator-orchestrator';
import { diagnosticianAgent, governorAgent } from './sub-agents';
import { logger } from '../voltagent-config';

class QualityOrchestrator extends AbstractOrchestrator<any> {
    protected readonly agentId = 'quality-agent';
    public readonly agentName = 'Quality Agent';

    public getSubAgents() {
        return [watchmanOrchestrator, auditorOrchestrator, investigatorOrchestrator, diagnosticianAgent, governorAgent];
    }

    public readonly purpose = 'Orchestrates data quality monitoring, validation, anomaly detection, and reporting';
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

const orchestrator = new QualityOrchestrator();

export const qualityPlatformOrchestrator = {
    name: orchestrator.agentName,
    purpose: orchestrator.purpose,
    version: orchestrator.version,
    getSubAgents: () => orchestrator.getSubAgents(),
    generateText: (message: string, options: { threadId?: string } = {}) => 
        orchestrator.execute(message, options.threadId)
};
