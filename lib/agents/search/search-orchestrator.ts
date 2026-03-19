/**
 * Search Platform Orchestrator — Microsoft Agent Framework Refactor (Phase 4)
 */

import { logger } from '../voltagent-config';
import { createAgentPipeline, runMiddlewareStage, createRunContext } from '../agent-middleware';

const pipeline = createAgentPipeline();

/**
 * Platform Adapter for Search & Discovery
 */
export const searchPlatformOrchestrator: any = {
    name: 'Search Agent',
    purpose: 'Enables asset discovery, semantic search, and cross-catalog federation',
    version: '1.2.0',
    getSubAgents: () => [],
    generateText: async (message: string) => {
        logger.info(`[SEARCH] INVOKING GRAPH -> Request: ${message}`);

        try {
            // Initialize Middleware Context
            const ctx = createRunContext('search-agent', 'SEARCH', message);
            await runMiddlewareStage('beforeRun', pipeline, ctx);

            const { runSearchGraph } = await import('../orchestration/search-graph');
            const graphResult = (await runSearchGraph(message)) as any;

            // Trace intent for middleware
            ctx.intent = graphResult.intent === 'discovery' ? 'discovery' : (graphResult.intent === 'recommendation' ? 'recommendation' : 'unknown');
            await runMiddlewareStage('afterClassify', pipeline, ctx);

            // Finalize context
            ctx.results = graphResult.results;
            await runMiddlewareStage('afterRun', pipeline, ctx);

            logger.info(`[SEARCH] GRAPH COMPLETED -> Intent: ${graphResult.intent}`);

            return {
                text: graphResult.finalResponse,
                state: graphResult
            };

        } catch (error) {
            logger.error(`[SEARCH] Graph execution failed: ${error}`);
            return {
                text: `Search failed: ${error}`,
                state: { error: true }
            };
        }
    }
};
