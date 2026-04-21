import { protocolOrchestratorGraph } from './protocol-graph';
import { logger } from './voltagent-config';

/**
 * Protocol Orchestrator (LangGraph Refactor)
 * 
 * Migrated from Mastra back to LangGraph for:
 * 1. Consistent graph-based orchestration across Helix OS.
 * 2. Simplified state management.
 */

/**
 * Integration helper
 * Maintains the same signature as the legacy implementation.
 */
export async function runProtocolOrchestrator(concept: string) {
    logger.info(`[Protocol Orchestrator] Starting Graph execution for: ${concept}`);
    
    const result = await protocolOrchestratorGraph.invoke({ concept });
    const final = result.finalResponse;

    // Map back to the legacy state shape for compatibility
    const finalState = {
        concept,
        literature: [], // Already synthesized in librarianResponse
        tteFramework: final?.framework,
        scenarios: final?.scenarios || [],
        status: 'completed',
        engine: 'LangGraph'
    };

    return {
        finalState,
        summary: final?.summary || 'Execution completed.',
        runId: `graph-${Date.now()}`
    };
}

// Export the graph itself for advanced usage
export { protocolOrchestratorGraph };
