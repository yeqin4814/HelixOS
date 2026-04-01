import { logger } from '../voltagent-config';
import { createAgentPipeline, runMiddlewareStage, createRunContext } from '../agent-middleware';

const pipeline = createAgentPipeline();

/**
 * Platform Adapter for Marketplace Center (v2 — Latency-Optimized)
 * 
 * Optimization: Removed serial middleware stages that blocked the response path.
 * The graph now handles intent classification internally (regex-based, no LLM).
 */
export const marketplacePlatformOrchestrator: any = {
    name: 'Marketplace Agent',
    purpose: 'Strategic Concierge for data asset procurement and fit-for-purpose scoring',
    version: '2.0.0',
    getSubAgents: () => [],
    generateText: async (message: string) => {
        const startMs = Date.now();
        logger.info(`[MARKETPLACE] INVOKING GRAPH -> Request: ${message}`);

        try {
            // Guardrail check (fast, non-LLM)
            const ctx = createRunContext('marketplace-agent', 'MARKETPLACE', message);
            await runMiddlewareStage('beforeRun', pipeline, ctx);

            // Check for guardrail blocks before invoking graph
            const blocked = ctx.guardrailViolations.some(v => v.blocked);
            if (blocked) {
                const reason = ctx.guardrailViolations.find(v => v.blocked)?.message || 'Blocked by guardrail';
                return { text: reason, state: { error: true, blocked: true } };
            }

            const { runMarketplaceGraph } = await import('../orchestration/marketplace-graph');
            const graphResult = (await runMarketplaceGraph(message)) as any;

            logger.info(`[MARKETPLACE] GRAPH COMPLETED -> Intent: ${graphResult.intent} (${Date.now() - startMs}ms)`);

            // Fire-and-forget post-run middleware (non-blocking)
            ctx.intent = graphResult.intent as any;
            ctx.results = graphResult.scores;
            runMiddlewareStage('afterRun', pipeline, ctx).catch(() => {});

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

