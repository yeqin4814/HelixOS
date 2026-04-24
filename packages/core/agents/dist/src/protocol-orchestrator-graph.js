import { logger } from './voltagent-config';
/**
 * Protocol Orchestrator — Pending LangGraph Migration
 *
 * Previously used Mastra Workflow engine. Now returns stub responses
 * while awaiting LangGraph implementation.
 */
/**
 * Integration helper
 * Maintains the same signature as the legacy implementation.
 */
export async function runProtocolOrchestrator(concept) {
    logger.info(`[Protocol Orchestrator] Pending LangGraph migration for: ${concept}`);
    const finalState = {
        concept,
        literature: [],
        tteFramework: null,
        scenarios: [],
        status: 'pending-migration',
    };
    return {
        finalState,
        summary: `Protocol orchestrator is pending migration to LangGraph. Concept: ${concept}`,
        runId: `stub-${Date.now()}`
    };
}
// Stub export for backward compatibility
export const protocolOrchestratorWorkflow = null;
//# sourceMappingURL=protocol-orchestrator-graph.js.map