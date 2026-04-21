/**
 * The Trust Broker Sub-Agent
 * 
 * Responsible for synthesizing low-level compliance data into 
 * high-level executive insights for management users.
 */

import { type TrustReport } from './types';
export type { TrustReport };

import { logger } from './voltagent-config';
import { createAgentPipeline, runMiddlewareStage, createRunContext } from "../agent-middleware";

const pipeline = createAgentPipeline();

import { trustGraph } from './trust/trust-graph';

/**
 * Generate a Trust Report through Trust Graph Orchestration
 */
export async function generateTrustReport(models: any[]): Promise<TrustReport> {
    logger.info(`[TRUST] INVOKING GRAPH -> Models: ${models.length}`);

    try {
        // Initialize Middleware Context
        const ctx = createRunContext('trust-agent', 'TRUST', `Trust Report for ${models.length} models`);
        await runMiddlewareStage('beforeRun', pipeline, ctx);

        const result = await trustGraph.invoke({ query: JSON.stringify(models) });
        const assessment = result.assessment || { trustScore: 0, verdict: "Assessment failed", flags: [] };

        // Trace intent for middleware
        ctx.intent = result.intent || 'unknown'; 
        await runMiddlewareStage('afterClassify', pipeline, ctx);

        // Finalize context
        ctx.results = { report: assessment };
        await runMiddlewareStage('afterRun', pipeline, ctx);

        logger.info(`[TRUST] GRAPH COMPLETED -> Score: ${assessment.trustScore}`);

        return assessment as any;

    } catch (error) {
        logger.error(`[TRUST] Graph execution failed: ${error}`);
        throw error;
    }
}
