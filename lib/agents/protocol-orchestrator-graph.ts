import { protocolWorkflow } from './mastra-pilot/protocol-workflow';
import { logger } from './voltagent-config';

/**
 * Protocol Orchestrator (Mastra Refactor)
 * 
 * This module was previously a LangGraph.js implementation.
 * It has been consolidated into the Mastra Workflow engine for:
 * 1. Superior telemetry via Mastra native spans.
 * 2. Better infrastructure alignment with DGX-Spark/Blackwell nodes.
 * 3. Simplified state management for linear evidence-to-protocol DAGs.
 */

/**
 * Integration helper
 * Maintains the same signature as the legacy LangGraph implementation.
 */
export async function runProtocolOrchestrator(concept: string) {
    logger.info(`[Protocol Orchestrator] Starting Mastra execution for: ${concept}`);
    
    // Create and start a Mastra Run
    const run = await (protocolWorkflow as any).createRun();
    const result: any = await run.start({ inputData: { concept } });
    
    // Extract results from steps
    const framework = result.steps?.['researcher-tte']?.output?.framework;
    const scenarios = result.steps?.['architect-scenarios']?.output?.scenarios || [];
    const literature = result.steps?.['librarian-evidence']?.output?.literature || [];

    // Map back to the legacy state shape for compatibility
    const finalState = {
        concept,
        literature,
        tteFramework: framework,
        scenarios,
        status: 'completed',
        mastraRunId: run.runId // Bonus metadata
    };

    return {
        finalState,
        summary: `Discovered ${literature.length} papers, defined ${framework?.studyName || 'N/A'}, and generated ${scenarios.length} scenarios.`,
        runId: run.runId
    };
}

// Export the workflow itself for advanced usage
export { protocolWorkflow as protocolOrchestratorWorkflow };
