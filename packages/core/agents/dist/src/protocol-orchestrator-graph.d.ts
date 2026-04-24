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
export declare function runProtocolOrchestrator(concept: string): Promise<{
    finalState: {
        concept: string;
        literature: never[];
        tteFramework: null;
        scenarios: never[];
        status: string;
    };
    summary: string;
    runId: string;
}>;
export declare const protocolOrchestratorWorkflow: null;
//# sourceMappingURL=protocol-orchestrator-graph.d.ts.map