import { logger } from '../voltagent-config';
import { createAgentPipeline, runMiddlewareStage, createRunContext } from '../agent-middleware';

const pipeline = createAgentPipeline();

/**
 * Platform Adapter for Insights Center
 */
export const insightsPlatformOrchestrator: any = {
    name: 'Insights Agent',
    purpose: 'Strategic AI Concierge for analytical stencils and on-demand simulations',
    version: '1.2.0',
    getSubAgents: () => [],
    generateText: async (message: string) => {
        logger.info(`[INSIGHTS] INVOKING GRAPH -> Request: ${message}`);

        try {
            // Initialize Middleware Context
            const ctx = createRunContext('insights-agent', 'INSIGHTS', message);
            await runMiddlewareStage('beforeRun', pipeline, ctx);

            const { insightsWorkflow } = await import('../mastra-pilot/orchestration/insights-workflow');
            const run = await insightsWorkflow.createRun();
            const graphResult: any = await run.start({ inputData: { query: message } });

            // Trace intent for middleware
            ctx.intent = graphResult.results?.['insights-router']?.output?.intent || 'unknown';
            await runMiddlewareStage('afterClassify', pipeline, ctx);

            // Finalize context
            ctx.results = graphResult.results?.['insights-generate']?.output || {};
            await runMiddlewareStage('afterRun', pipeline, ctx);

            logger.info(`[INSIGHTS] MASTRA COMPLETED -> Intent: ${ctx.intent}`);

            return {
                text: graphResult.results?.['insights-generate']?.output?.narrative || 'Insights generated.',
                state: graphResult
            };

        } catch (error) {
            logger.error(`[INSIGHTS] Graph execution failed: ${error}`);
            return {
                text: `Insights failed: ${error}`,
                state: { error: true }
            };
        }
    },
    execute: async (request: string) => {
        const { runInsightsGraph } = await import('../orchestration/insights-graph');
        return runInsightsGraph(request);
    }
};

/**
 * InsightsOrchestrator Class Wrapper (Legacy/Direct API)
 */
export class InsightsOrchestrator {
    private request: string;

    constructor(request: string) {
        this.request = request;
    }

    async run() {
        try {
            const { runInsightsGraph } = await import('../orchestration/insights-graph');
            return await runInsightsGraph(this.request);
        } catch (error) {
            console.error("[INSIGHTS ORCHESTRATOR] Graph failure:", error);
            throw error;
        }
    }
}
