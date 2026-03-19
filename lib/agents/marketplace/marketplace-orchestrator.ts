import { logger } from '../voltagent-config';
import { createAgentPipeline, runMiddlewareStage, createRunContext } from '../agent-middleware';

const pipeline = createAgentPipeline();

/**
 * Platform Adapter for Marketplace Center
 */
export const marketplacePlatformOrchestrator: any = {
    name: 'Marketplace Agent',
    purpose: 'Strategic Concierge for data asset procurement and fit-for-purpose scoring',
    version: '1.0.0',
    getSubAgents: () => [],
    generateText: async (message: string) => {
        logger.info(`[MARKETPLACE] INVOKING GRAPH -> Request: ${message}`);

        try {
            // Initialize Middleware Context
            const ctx = createRunContext('marketplace-agent', 'MARKETPLACE', message);
            await runMiddlewareStage('beforeRun', pipeline, ctx);

            const { runMarketplaceGraph } = await import('../orchestration/marketplace-graph');
            const graphResult = (await runMarketplaceGraph(message)) as any;

            // Trace intent for middleware
            ctx.intent = graphResult.intent as any;
            await runMiddlewareStage('afterClassify', pipeline, ctx);

            // Finalize context
            ctx.results = graphResult.scores;
            await runMiddlewareStage('afterRun', pipeline, ctx);

            logger.info(`[MARKETPLACE] GRAPH COMPLETED -> Intent: ${graphResult.intent}`);

            return {
                text: graphResult.finalResponse,
                state: graphResult
            };

        } catch (error) {
            logger.error(`[MARKETPLACE] Graph execution failed: ${error}`);
            return {
                text: `Marketplace procurement failed: ${error}`,
                state: { error: true }
            };
        }
    },
    execute: async (request: string) => {
        const { runMarketplaceGraph } = await import('../orchestration/marketplace-graph');
        return runMarketplaceGraph(request);
    }
};

export const marketplaceAgent = marketplacePlatformOrchestrator;
