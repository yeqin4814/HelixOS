import { gatekeeperAgent, provisionerAgent, reviewerAgent } from './sub-agents';
import { logger } from '../voltagent-config';
import { createAgentPipeline, runMiddlewareStage, createRunContext } from '../agent-middleware';

const pipeline = createAgentPipeline();

export const accessPlatformOrchestrator = {
    name: 'Access Agent',
    purpose: 'Handles identity and access management across data assets',
    version: '2.0.0-GRAPH',
    getSubAgents: () => [gatekeeperAgent, provisionerAgent, reviewerAgent],
    generateText: async (message: string, threadId: string = "default-access") => {
        logger.info(`[Access Orchestrator] INVOKING GRAPH -> Thread: ${threadId}`);
        
        // Initialize Middleware Context (Non-blocking where possible)
        const ctx = createRunContext('access-agent', 'Access Agent', message);
        await runMiddlewareStage('beforeRun', pipeline, ctx);

        const { accessWorkflow } = await import('../mastra-pilot/orchestration/access-workflow');
        const run = await accessWorkflow.createRun();
        const graphResult: any = await run.start({ inputData: { query: message } });

        // Populate context with results for auditing/telemetry
        ctx.intent = graphResult.results?.['access-router']?.output?.intent || 'unknown';
        ctx.results = graphResult.results?.['access-fulfillment']?.output || {};

        // FIRE-AND-FORGET: Non-blocking post-run middleware (Audit & Observability)
        runMiddlewareStage('afterRun', pipeline, ctx).catch(err => {
            logger.error(`[Access Orchestrator] Post-run middleware failed: ${err.message}`);
        });

        logger.info(`[Access Orchestrator] MASTRA COMPLETED -> Intent: ${ctx.intent}`);
        
        return { 
            text: graphResult.results?.['access-fulfillment']?.output?.reason || "Access evaluation complete.", 
            state: graphResult 
        };
    }
};
