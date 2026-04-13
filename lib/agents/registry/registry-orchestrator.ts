import { logger } from '../voltagent-config';
import { createAgentPipeline, runMiddlewareStage, createRunContext } from '../agent-middleware';

const pipeline = createAgentPipeline();

/**
 * Platform Adapter for AI Registry Center
 */
export const registryPlatformOrchestrator: any = {
    name: 'Registry Agent',
    purpose: 'AI Model Registry Concierge for search and benchmarking',
    version: '1.0.0',
    getSubAgents: () => [],
    generateText: async (message: string) => {
        logger.info(`[REGISTRY] INVOKING GRAPH -> Request: ${message}`);

        try {
            // Initialize Middleware Context
            const ctx = createRunContext('registry-agent', 'REGISTRY', message);
            await runMiddlewareStage('beforeRun', pipeline, ctx);

            const { registryWorkflow } = await import('../mastra-pilot/orchestration/registry-workflow');
            const run = await registryWorkflow.createRun();
            const graphResult: any = await run.start({ inputData: { query: message } });

            // Trace intent for middleware
            ctx.intent = graphResult.results?.['registry-router']?.output?.intent || 'unknown';
            await runMiddlewareStage('afterClassify', pipeline, ctx);

            // Finalize context
            ctx.results = graphResult.results?.['registry-execute']?.output?.results || {};
            await runMiddlewareStage('afterRun', pipeline, ctx);

            logger.info(`[REGISTRY] MASTRA COMPLETED -> Intent: ${ctx.intent}`);

            return {
                text: graphResult.results?.['registry-synthesis']?.output?.brief || 'Registry search completed.',
                state: graphResult
            };

        } catch (error) {
            logger.error(`[REGISTRY] Graph execution failed: ${error}`);
            return {
                text: `Registry query failed: ${error}`,
                state: { error: true }
            };
        }
    },
    execute: async (request: string) => {
        const { runRegistryGraph } = await import('../orchestration/registry-graph');
        return runRegistryGraph(request);
    }
};

export const registryAgent = registryPlatformOrchestrator;
