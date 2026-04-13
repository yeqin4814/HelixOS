import { logger } from '../voltagent-config';
import { createAgentPipeline, runMiddlewareStage, createRunContext } from '../agent-middleware';
import { semanticSubAgents } from './sub-agents';

const pipeline = createAgentPipeline();

/**
 * Platform Adapter for Semantic Engine (EASL)
 */
export const semanticPlatformOrchestrator: any = {
    name: 'Semantic Agent',
    purpose: 'Unified cognitive substrate and regulatory memory',
    version: '2.1.0',
    getSubAgents: () => semanticSubAgents,
    generateText: async (message: string) => {
        logger.info(`[SEMANTIC] INVOKING GRAPH -> Request: ${message}`);

        try {
            // Initialize Middleware Context
            const ctx = createRunContext('semantic-agent', 'SEMANTIC', message);
            await runMiddlewareStage('beforeRun', pipeline, ctx);

            const { semanticWorkflow } = await import('../mastra-pilot/orchestration/semantic-workflow');
            const run = await semanticWorkflow.createRun();
            const graphResult: any = await run.start({ inputData: { query: message } });

            // Trace intent for middleware
            ctx.intent = 'modeling'; // Core semantic modeling
            await runMiddlewareStage('afterClassify', pipeline, ctx);

            // Finalize context
            ctx.results = graphResult.results?.['semantic-executor']?.output?.results || {};
            await runMiddlewareStage('afterRun', pipeline, ctx);

            logger.info(`[SEMANTIC] MASTRA COMPLETED -> Plan: ${JSON.stringify(graphResult.results?.['semantic-planner']?.output)}`);

            return {
                text: graphResult.results?.['semantic-synthesis']?.output?.summary || 'Semantic synthesis completed.',
                state: graphResult
            };

        } catch (error) {
            logger.error(`[SEMANTIC] Graph execution failed: ${error}`);
            return {
                text: `Semantic synthesis failed: ${error}`,
                state: { error: true }
            };
        }
    },
    execute: async (request: string) => {
        const { runSemanticGraph } = await import('../orchestration/semantic-graph');
        return runSemanticGraph(request);
    }
};

export const semanticAgent = semanticPlatformOrchestrator;
