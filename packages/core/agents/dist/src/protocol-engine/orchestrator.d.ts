import { type ProtocolAgent, type ProtocolTool } from "./types";
/**
 * Registry of agents required for protocol authoring (DIP)
 */
export interface ProtocolAgents {
    tteTool: ProtocolTool;
    librarian: ProtocolAgent;
    writer: ProtocolAgent;
    auditor: ProtocolAgent;
    regulatory: ProtocolAgent;
}
/**
 * Protocol Engine Orchestrator
 * (Phase 3: Iterative Refinement & Regulatory Validation)
 */
export declare class ProtocolOrchestrator {
    private graph;
    private agents;
    constructor(agents?: Partial<ProtocolAgents>);
    /**
     * Definition of the LangGraph state machine (Planning + Execution Coordination)
     */
    private buildGraph;
    /**
     * Main entry point to process a protocol draft
     */
    process(params: {
        draft: string;
        threadId: string;
    }): Promise<{
        state: any;
        tasks: never[];
        status: any;
        qualityScore: any;
        iterations: any;
        studyType: any;
        methodology: any;
        draft_content: any;
        pico: any;
        audit_notes: any;
        methodsLog: any;
    }>;
}
//# sourceMappingURL=orchestrator.d.ts.map