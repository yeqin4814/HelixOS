import { AbstractOrchestrator } from '../core/abstract-orchestrator';
import { type AgentRunContext } from '../agent-middleware';
import { semanticSubAgents } from './sub-agents';
import { logger } from '../voltagent-config';

class SemanticOrchestrator extends AbstractOrchestrator<any> {
    protected readonly agentId = 'semantic-agent';
    public readonly agentName = 'Semantic Agent';

    public getSubAgents() {
        return semanticSubAgents;
    }

    public readonly purpose = 'Unified cognitive substrate and regulatory memory';
    public readonly version = '3.0.0-LANGGRAPH';

    protected async performWork(ctx: AgentRunContext, threadId: string): Promise<any> {
        logger.info(`[${this.agentName}] Orchestrating semantic response for: ${ctx.request.substring(0, 50)}...`);

        // Classification Logic (Transition to LangGraph Router later)
        const isQuestion = ctx.request.includes('?') || ctx.request.toLowerCase().includes('what') || ctx.request.toLowerCase().includes('how');
        const isModeling = ctx.request.toLowerCase().includes('model') || ctx.request.toLowerCase().includes('schema') || ctx.request.toLowerCase().includes('standard');
        
        try {
            let response;
            if (isModeling) {
                logger.info(`[${this.agentName}] Routing to Modeling Agent`);
                response = await semanticSubAgents.find(a => a.name === 'The Modeling Agent')?.generateText(ctx.request);
            } else if (isQuestion) {
                logger.info(`[${this.agentName}] Routing to Interviewer Agent`);
                response = await semanticSubAgents.find(a => a.name === 'The Interviewer Agent')?.generateText(ctx.request);
            } else {
                logger.info(`[${this.agentName}] Routing to Retrieval Agent`);
                response = await semanticSubAgents.find(a => a.name === 'The Retrieval Agent')?.generateText(ctx.request);
            }

            return {
                text: response?.text || "Semantic substrate processed the request.",
                state: response?.state || {},
                traces: [...(ctx.traces || []), { agent: this.agentName, action: 'Orchestrated', timestamp: Date.now() }],
                threadId,
            };
        } catch (error: any) {
            return this.handleError(error, ctx);
        }
    }

    protected handleError(error: any, ctx: AgentRunContext): any {
        logger.error(`[${this.agentName}] Failed: ${error}`);
        return { text: `${this.agentName} encountered an error.`, error: error.message, traces: ctx.traces };
    }
}

const orchestrator = new SemanticOrchestrator();

export const semanticPlatformOrchestrator: any = {
    name: orchestrator.agentName,
    purpose: orchestrator.purpose,
    version: orchestrator.version,
    getSubAgents: () => orchestrator.getSubAgents(),
    generateText: (message: string, options: { threadId?: string } = {}) => 
        orchestrator.execute(message, options.threadId)
};

export const semanticAgent = semanticPlatformOrchestrator;
