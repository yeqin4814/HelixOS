/**
 * The Trust Broker Sub-Agent
 * 
 * Responsible for synthesizing low-level compliance data into 
 * high-level executive insights for management users.
 */

import { type TrustReport } from './types';
export type { TrustReport };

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

        const { trustWorkflow } = await import('./mastra-pilot/orchestration/trust-workflow');
        const run = await trustWorkflow.createRun();
        const graphResult: any = await run.start({ inputData: { query: JSON.stringify(models) } });

        // Trace intent for middleware
        ctx.intent = 'unknown'; // Narrative synthesis
        await runMiddlewareStage('afterClassify', pipeline, ctx);

        // Finalize context
        const results = graphResult.results?.['trust-assessment']?.output || {};
        ctx.results = { report: results };
        await runMiddlewareStage('afterRun', pipeline, ctx);

        logger.info(`[TRUST] MASTRA COMPLETED -> Score: ${results.trustScore}`);

        return results;

    } catch (error) {
        logger.error(`[TRUST] Graph execution failed: ${error}`);
        throw error;
    }
}
