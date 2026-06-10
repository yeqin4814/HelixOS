import { calculatorAgent, forecasterAgent, alerterAgent } from './sub-agents';
import { GraphOrchestrator } from '../core/graph-orchestrator';
import { type AgentRunContext } from '../agent-middleware';
import { logger } from '../voltagent-config';
import { HumanMessage } from '@langchain/core/messages';
import { kpiGraph, type KPIGraphType } from '../orchestration/kpi-graph';

class KPIOrchestrator extends GraphOrchestrator<KPIGraphType, any> {
    protected readonly agentId = 'kpi-agent';
    public readonly agentName = 'KPI Agent';

    constructor() {
        super(kpiGraph);
    }

    public getSubAgents() {
        return [calculatorAgent, forecasterAgent, alerterAgent];
    }

    public readonly purpose = 'Tracks governance metrics, generates reports, and provides insights';
    public readonly version = '3.1.0-GRAPH-HARDENED';

    protected mapContextToState(ctx: AgentRunContext): KPIGraphType {
        return {
            messages: [new HumanMessage(ctx.request)],
            requestId: ctx.runId || ctx.requestId,
            intent: 'unknown',
            results: {},
            auditTrail: [],
            telemetry: { startTime: Date.now() }
        } as any;
    }

    protected mapStateToResult(state: KPIGraphType, ctx: AgentRunContext, threadId: string): any {
        void ctx;
        const latestMessage = state.messages && state.messages.length > 0
            ? state.messages[state.messages.length - 1]
            : undefined;
        const synthesizedText = latestMessage
            ? String((latestMessage as any).content || '')
            : 'KPI analysis complete.';

        return {
            text: synthesizedText,
            results: state.results,
            intent: state.intent,
            telemetry: state.telemetry,
            auditTrail: state.auditTrail,
            threadId,
            state
        };
    }

    protected handleError(error: any, ctx: AgentRunContext): any {
        logger.error(`[${this.agentName}] Failed: ${error}`);
        return {
            text: `${this.agentName} encountered an error during graph execution.`,
            error: error.message,
            traces: ctx.traces,
            status: 'fail'
        };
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
