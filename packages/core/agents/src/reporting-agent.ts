/**
 * Reporting Agent logic for automated CSR generation.
 */

export interface ReportSection {
    id: string
    title: string
    content: string
    status: "draft" | "reviewed" | "locked"
    citations: string[]
}

export interface CSRDraft {
    studyId: string
    studyTitle: string
    abstract: string
    sections: ReportSection[]
    complianceScore: number
    digitalSignature?: string
}

import { logger } from './voltagent-config';
import { createAgentPipeline, runMiddlewareStage, createRunContext } from './agent-middleware';

const pipeline = createAgentPipeline();

/**
 * Generate a CSR (Clinical Study Report) through Reporting Graph Orchestration
 */
export async function generateCSRDraft(
    studyId: string, 
    studyTitle: string, 
    results: any
): Promise<any> {
    logger.info(`[REPORTING] INVOKING GRAPH -> Study: ${studyId}`);

    try {
        // Initialize Middleware Context
        const ctx = createRunContext('reporting-agent', 'REPORTING', `CSR Generation for ${studyId}`);
        await runMiddlewareStage('beforeRun', pipeline, ctx);

        const { runReportingGraph } = await import('./orchestration/reporting-graph');
        const graphResult = await runReportingGraph(studyId, studyTitle, results, ctx.requestId);

        // Trace intent for middleware
        ctx.intent = 'storytelling';
        await runMiddlewareStage('afterClassify', pipeline, ctx);

        // Finalize context
        ctx.results = { sections: graphResult.sections };
        await runMiddlewareStage('afterRun', pipeline, ctx);

        logger.info(`[REPORTING] GRAPH COMPLETED -> Status: ${graphResult.status}`);

        return {
            ...graphResult.draft,
            complianceScore: graphResult.complianceScore,
            signature: graphResult.signature,
            status: graphResult.status || 'unknown'
        };

    } catch (error) {
        logger.error(`[REPORTING] Graph execution failed: ${error}`);
        throw error; // Let consumer handle failure UI
    }
}

/**
 * Legacy interface wrapper for backward compatibility
 */
export async function generateCSRDraftLegacy(studyId: string, studyTitle: string, results: any): Promise<any> {
    const graphResult = await generateCSRDraft(studyId, studyTitle, results);
    return {
        studyId: graphResult.studyId,
        studyTitle: graphResult.studyTitle,
        abstract: graphResult.abstract,
        sections: graphResult.sections,
        complianceScore: graphResult.complianceScore,
        digitalSignature: graphResult.signature
    };
}
