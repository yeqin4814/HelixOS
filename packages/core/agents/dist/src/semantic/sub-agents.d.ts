/**
 * Enterprise Agentic Semantic Layer (EASL) — Sub-Agents
 *
 * Specialized agents that manage specific cognitive and memory components.
 */
export declare const modelingAgent: import("..").SemanticSubAgent;
export declare const contextAgent: import("..").SemanticSubAgent;
export declare const memoryAgent: import("..").SemanticSubAgent;
export declare const retrievalAgent: import("..").SemanticSubAgent;
export declare const complianceAgent: import("..").SemanticSubAgent;
export declare const metadataAgent: import("..").SemanticSubAgent;
export declare const evidenceAgent: import("..").SemanticSubAgent;
export declare const interviewerAgent: import("..").SemanticSubAgent;
export declare const ontologyAgent: import("..").SemanticSubAgent;
/**
 * Executes a Socratic interview loop using the interviewerAgent.
 */
export declare function runInterviewLoop(directive: string): Promise<string>;
export declare const semanticSubAgents: import("..").SemanticSubAgent[];
//# sourceMappingURL=sub-agents.d.ts.map