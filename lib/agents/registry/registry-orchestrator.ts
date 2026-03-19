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

            const { runRegistryGraph } = await import('../orchestration/registry-graph');
            const graphResult = (await runRegistryGraph(message)) as any;

            // Trace intent for middleware
            ctx.intent = graphResult.intent as any;
            await runMiddlewareStage('afterClassify', pipeline, ctx);

            // Finalize context
            ctx.results = graphResult.benchmarks;
            await runMiddlewareStage('afterRun', pipeline, ctx);

            logger.info(`[REGISTRY] GRAPH COMPLETED -> Intent: ${graphResult.intent}`);

            return {
                text: graphResult.finalResponse,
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
