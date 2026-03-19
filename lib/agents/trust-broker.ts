/**
 * The Trust Broker Sub-Agent
 * 
 * Responsible for synthesizing low-level compliance data into 
 * high-level executive insights for management users.
 */

export interface TrustReport {
    aggregateScore: number
    compliantCount: number
    nonCompliantCount: number
    activeRisks: number
    summary: string
    topComplianceGaps: Array<{ area: string; gap: string }>
    agentRecommendation: string
}

import { logger } from './voltagent-config';
import { createAgentPipeline, runMiddlewareStage, createRunContext } from './agent-middleware';

const pipeline = createAgentPipeline();

/**
 * Generate a Trust Report through Trust Graph Orchestration
 */
export async function generateTrustReport(models: any[]): Promise<TrustReport> {
    logger.info(`[TRUST] INVOKING GRAPH -> Models: ${models.length}`);

    try {
        // Initialize Middleware Context
        const ctx = createRunContext('trust-agent', 'TRUST', `Trust Report for ${models.length} models`);
        await runMiddlewareStage('beforeRun', pipeline, ctx);

        const { runTrustGraph } = await import('./orchestration/trust-graph');
        const graphResult = (await runTrustGraph(models)) as any;

        // Trace intent for middleware
        ctx.intent = 'unknown'; // Narrative synthesis
        await runMiddlewareStage('afterClassify', pipeline, ctx);

        // Finalize context
        ctx.results = { report: graphResult.results };
        await runMiddlewareStage('afterRun', pipeline, ctx);

        logger.info(`[TRUST] GRAPH COMPLETED -> Score: ${graphResult.results.aggregateScore}`);

        return graphResult.results;

    } catch (error) {
        logger.error(`[TRUST] Graph execution failed: ${error}`);
        throw error;
    }
}
