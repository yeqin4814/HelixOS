// Dynamic import handled inside execution methods
import { watchmanOrchestrator } from './watchman-orchestrator';
import { auditorOrchestrator } from './auditor-orchestrator';
import { investigatorOrchestrator } from './investigator-orchestrator';
import { diagnosticianAgent, governorAgent } from './sub-agents';
import { logger } from '../voltagent-config';

/**
 * Platform Adapter for Quality Center module
 * 
 * Implements a compatible subset of the Agent interface for the unified registry.
 */
export const qualityPlatformOrchestrator = {
    name: 'Quality Agent',
    purpose: 'Orchestrates data quality monitoring, validation, anomaly detection, and reporting',
    version: '2.0.0-GRAPH',
    getSubAgents: () => [watchmanOrchestrator, auditorOrchestrator, investigatorOrchestrator, diagnosticianAgent, governorAgent],
    generateText: async (message: string, threadId: string = "default-quality") => {
        logger.info(`[Quality Orchestrator] INVOKING MASTRA -> Thread: ${threadId}`);
        const { qualityWorkflow } = await import('../mastra-pilot/orchestration/quality-workflow');
        const run = await qualityWorkflow.createRun();
        const state: any = await run.start({ inputData: { query: message } });
        
        // Map Mastra results back to expected Helix response
        const assessment = state.results?.['quality-synthesis']?.output;
        
        return {
            text: assessment?.recommendation || 'Quality assessment complete.',
            state: { 
                ...state, 
                finalResponse: assessment?.recommendation,
                assessment 
            }
        };
    },
    execute: async (request: string, threadId: string = "default-quality") => {
        const { qualityWorkflow } = await import('../mastra-pilot/orchestration/quality-workflow');
        const run = await qualityWorkflow.createRun();
        return await run.start({ inputData: { query: request } });
    }
};
