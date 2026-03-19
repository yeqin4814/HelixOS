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

            const { runInsightsGraph } = await import('../orchestration/insights-graph');
            const graphResult = (await runInsightsGraph(message)) as any;

            // Trace intent for middleware
            ctx.intent = graphResult.intent as any;
            await runMiddlewareStage('afterClassify', pipeline, ctx);

            // Finalize context
            ctx.results = graphResult.results;
            await runMiddlewareStage('afterRun', pipeline, ctx);

            logger.info(`[INSIGHTS] GRAPH COMPLETED -> Intent: ${graphResult.intent}`);

            return {
                text: graphResult.finalResponse,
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
