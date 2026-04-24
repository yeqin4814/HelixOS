import { tteFrameworkTool, scenarioTool, gapAnalysisTool } from './tools/study-design-tools';
export { tteFrameworkTool, scenarioTool, gapAnalysisTool };
/**
 * Enhanced Sub-Agent: The Evidence Librarian (Mastra Powered)
 */
export declare const evidenceLibrarian: {
    name: string;
    purpose: string;
    instructions: string;
    generateText: (request: string, options?: {
        threadId?: string;
    }) => Promise<{
        text: string;
        state: {
            engine: string;
            persistence: string;
            threadId: string;
            literatureCount: number;
            trialsCount: number;
            hasDeepReport: boolean;
        };
    }>;
};
export declare const protocolAgent: import("./semantic-agent-base").SemanticSubAgent;
export declare const feasibilityAnalyst: import("./semantic-agent-base").SemanticSubAgent;
export declare const medicalWriter: import("./semantic-agent-base").SemanticSubAgent;
export declare const integrityAuditor: import("./semantic-agent-base").SemanticSubAgent;
import { regulatoryReportingAgent } from './reporting/regulatory-agent';
export declare const studyDesignAgent: import("./semantic-agent-base").SemanticSubAgent;
export { regulatoryReportingAgent };
export declare const evidenceAgents: {
    'protocol-agent': import("./semantic-agent-base").SemanticSubAgent;
    researcherAgent: import("./semantic-agent-base").SemanticSubAgent;
    scenarioArchitectAgent: import("./semantic-agent-base").SemanticSubAgent;
    'causal-agent': import("@voltagent/core").Agent;
    'data-agent': import("@voltagent/core").Agent;
    'reporting-agent': import("@voltagent/core").Agent;
    'governance-agent': import("@voltagent/core").Agent;
    'feasibility-analyst': import("./semantic-agent-base").SemanticSubAgent;
    'medical-writer': import("./semantic-agent-base").SemanticSubAgent;
    'integrity-auditor': import("./semantic-agent-base").SemanticSubAgent;
    'evidence-librarian': {
        name: string;
        purpose: string;
        instructions: string;
        generateText: (request: string, options?: {
            threadId?: string;
        }) => Promise<{
            text: string;
            state: {
                engine: string;
                persistence: string;
                threadId: string;
                literatureCount: number;
                trialsCount: number;
                hasDeepReport: boolean;
            };
        }>;
    };
    'study-design-agent': import("./semantic-agent-base").SemanticSubAgent;
    'notebook-agent': import("./semantic-agent-base").SemanticSubAgent;
};
//# sourceMappingURL=evidence-agents.d.ts.map