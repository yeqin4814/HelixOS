/**
 * Protocol State Schema (State Management)
 * Expanded for Agentic Workflow refinement and traceability.
 */
export declare const ProtocolAnnotation: import("@langchain/langgraph").AnnotationRoot<{
    draft: import("@langchain/langgraph").LastValue<string>;
    pico: import("@langchain/langgraph").LastValue<any>;
    tasks: import("@langchain/langgraph").BinaryOperatorAggregate<{
        id: string;
        title: string;
    }[], {
        id: string;
        title: string;
    }[]>;
    research_findings: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
    draft_content: import("@langchain/langgraph").LastValue<string>;
    audit_notes: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
    status: import("@langchain/langgraph").BinaryOperatorAggregate<"completed" | "drafting" | "planning" | "researching" | "reviewing" | "refining", "completed" | "drafting" | "planning" | "researching" | "reviewing" | "refining">;
    thread_id: import("@langchain/langgraph").LastValue<string>;
    methodsLog: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    refinementCount: import("@langchain/langgraph").BinaryOperatorAggregate<number, number>;
    qualityScore: import("@langchain/langgraph").BinaryOperatorAggregate<number, number>;
    studyType: import("@langchain/langgraph").BinaryOperatorAggregate<"registry" | "interventional" | "observational" | "qualitative" | "diagnostic" | "systematic_review" | undefined, "registry" | "interventional" | "observational" | "qualitative" | "diagnostic" | "systematic_review" | undefined>;
    methodology: import("@langchain/langgraph").BinaryOperatorAggregate<"Cohort" | "RCT" | "Case-Control" | "Cross-Sectional" | "Focus-Group" | "Meta-Analysis" | "Systematic Review" | "Scoping Review" | "Retrospective Chart Review" | "Survey/Questionnaire" | undefined, "Cohort" | "RCT" | "Case-Control" | "Cross-Sectional" | "Focus-Group" | "Meta-Analysis" | "Systematic Review" | "Scoping Review" | "Retrospective Chart Review" | "Survey/Questionnaire" | undefined>;
    irbReviewLevel: import("@langchain/langgraph").BinaryOperatorAggregate<"exempt" | "expedited" | "full_board" | undefined, "exempt" | "expedited" | "full_board" | undefined>;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BinaryOperatorAggregate<import("@langchain/core/messages").BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], import("@langchain/core/messages").BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
    results: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    errors: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    auditTrail: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
    finalResponse: import("@langchain/langgraph").LastValue<any>;
}>;
export type ProtocolState = typeof ProtocolAnnotation.State;
export interface ProtocolNodeResponse extends Partial<ProtocolState> {
}
/**
 * Interface for Protocol Agents to adhere to DIP
 */
export interface ProtocolAgent {
    generateText: (prompt: string, options?: any) => Promise<{
        text: string;
    }>;
}
/**
 * Interface for PICO/TTE Tool
 */
export interface ProtocolTool {
    execute: (params: {
        concept: string;
    }) => Promise<any>;
}
//# sourceMappingURL=types.d.ts.map