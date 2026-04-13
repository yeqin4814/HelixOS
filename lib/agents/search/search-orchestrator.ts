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

            const { searchWorkflow } = await import('../mastra-pilot/orchestration/search-workflow');
            const run = await searchWorkflow.createRun();
            const graphResult: any = await run.start({ inputData: { query: message } });

            // Trace intent for middleware
            ctx.intent = graphResult.results?.['search-router']?.output?.intent || 'unknown';
            await runMiddlewareStage('afterClassify', pipeline, ctx);

            // Finalize context
            ctx.results = graphResult.results?.['search-dispatch']?.output?.results || {};
            await runMiddlewareStage('afterRun', pipeline, ctx);

            logger.info(`[SEARCH] MASTRA COMPLETED -> Intent: ${ctx.intent}`);

            return {
                text: graphResult.results?.['search-synthesis']?.output?.brief || 'Search complete.',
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
