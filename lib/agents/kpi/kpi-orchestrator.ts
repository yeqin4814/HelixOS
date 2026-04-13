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

        const { kpiWorkflow } = await import('../mastra-pilot/orchestration/kpi-workflow');
        const run = await kpiWorkflow.createRun();
        const graphResult: any = await run.start({ inputData: { query: message } });

        // Trace intent for middleware
        ctx.intent = graphResult.results?.['kpi-router']?.output?.intent || 'unknown';
        await runMiddlewareStage('afterClassify', pipeline, ctx);

        // Finalize context
        ctx.results = graphResult.results?.['kpi-execute']?.output?.results || {};
        await runMiddlewareStage('afterRun', pipeline, ctx);

        logger.info(`[KPI Orchestrator] MASTRA COMPLETED -> Intent: ${ctx.intent}`);
        
        return { 
            text: graphResult.results?.['kpi-synthesis']?.output?.brief || "KPI analysis complete.", 
            state: graphResult 
        };
    }
};
