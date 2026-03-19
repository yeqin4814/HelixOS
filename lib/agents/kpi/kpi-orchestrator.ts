import { calculatorAgent, forecasterAgent, alerterAgent } from './sub-agents';
import { logger } from '../voltagent-config';
import { createAgentPipeline, runMiddlewareStage, createRunContext } from '../agent-middleware';

const pipeline = createAgentPipeline();

export const kpiPlatformOrchestrator = {
    name: 'KPI Agent',
    purpose: 'Tracks governance metrics, generates reports, and provides insights',
    version: '2.0.0-GRAPH',
    getSubAgents: () => [calculatorAgent, forecasterAgent, alerterAgent],
    generateText: async (message: string, threadId: string = "default-kpi") => {
        logger.info(`[KPI Orchestrator] INVOKING GRAPH -> Thread: ${threadId}`);
        
        // Initialize Middleware Context
        const ctx = createRunContext('kpi-agent', 'KPI Agent', message);
        await runMiddlewareStage('beforeRun', pipeline, ctx);

        const { runKPIGraph } = await import('../orchestration/kpi-graph');
        const graphResult = (await runKPIGraph(message, threadId)) as any;

        // Trace intent for middleware
        ctx.intent = graphResult.intent;
        await runMiddlewareStage('afterClassify', pipeline, ctx);

        // Finalize context
        ctx.results = graphResult.results;
        await runMiddlewareStage('afterRun', pipeline, ctx);

        logger.info(`[KPI Orchestrator] GRAPH COMPLETED -> Intent: ${graphResult.intent}`);
        
        return { 
            text: graphResult.finalResponse || "KPI analysis complete.", 
            state: graphResult 
        };
    }
};
