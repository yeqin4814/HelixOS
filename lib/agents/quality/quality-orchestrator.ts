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
        logger.info(`[Quality Orchestrator] INVOKING GRAPH -> Thread: ${threadId}`);
        const { runQualityGraph } = await import('../orchestration/quality-graph');
        const state = await runQualityGraph(message, threadId);
        return {
            text: state.finalResponse,
            state: state // Providing full state for telemetry/dashboard
        };
    },
    execute: async (request: string, threadId: string = "default-quality") => {
        const { runQualityGraph } = await import('../orchestration/quality-graph');
        return await runQualityGraph(request, threadId);
    }
};
