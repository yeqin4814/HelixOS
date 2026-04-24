/**
 * Protocol State Schema (State Management)
 * Expanded for Agentic Workflow refinement and traceability.
 */
export declare const ProtocolAnnotation: import("@langchain/langgraph").AnnotationRoot<{
    draft: import("@langchain/langgraph").LastValue<string>;
    pico: import("@langchain/langgraph").LastValue<any>;
    tasks: import("@langchain/langgraph").BaseChannel<{
        id: string;
        title: string;
    }[], {
        id: string;
        title: string;
    }[] | import("@langchain/langgraph").OverwriteValue<{
        id: string;
        title: string;
    }[]>, unknown>;
    research_findings: import("@langchain/langgraph").BaseChannel<string[], string[] | import("@langchain/langgraph").OverwriteValue<string[]>, unknown>;
    draft_content: import("@langchain/langgraph").LastValue<string>;
    audit_notes: import("@langchain/langgraph").BaseChannel<string[], string[] | import("@langchain/langgraph").OverwriteValue<string[]>, unknown>;
    status: import("@langchain/langgraph").BaseChannel<"completed" | "drafting" | "planning" | "researching" | "reviewing" | "refining", "completed" | "drafting" | "planning" | "researching" | "reviewing" | "refining" | import("@langchain/langgraph").OverwriteValue<"completed" | "drafting" | "planning" | "researching" | "reviewing" | "refining">, unknown>;
    thread_id: import("@langchain/langgraph").LastValue<string>;
    methodsLog: import("@langchain/langgraph").BaseChannel<any[], any[] | import("@langchain/langgraph").OverwriteValue<any[]>, unknown>;
    refinementCount: import("@langchain/langgraph").BaseChannel<number, number | import("@langchain/langgraph").OverwriteValue<number>, unknown>;
    qualityScore: import("@langchain/langgraph").BaseChannel<number, number | import("@langchain/langgraph").OverwriteValue<number>, unknown>;
    studyType: import("@langchain/langgraph").BaseChannel<"registry" | "interventional" | "observational" | "qualitative" | "diagnostic" | "systematic_review" | undefined, "registry" | "interventional" | "observational" | "qualitative" | "diagnostic" | "systematic_review" | import("@langchain/langgraph").OverwriteValue<"registry" | "interventional" | "observational" | "qualitative" | "diagnostic" | "systematic_review" | undefined> | undefined, unknown>;
    methodology: import("@langchain/langgraph").BaseChannel<"RCT" | "Cohort" | "Case-Control" | "Cross-Sectional" | "Focus-Group" | "Meta-Analysis" | "Systematic Review" | "Scoping Review" | "Retrospective Chart Review" | "Survey/Questionnaire" | undefined, "RCT" | "Cohort" | "Case-Control" | "Cross-Sectional" | "Focus-Group" | "Meta-Analysis" | "Systematic Review" | "Scoping Review" | "Retrospective Chart Review" | "Survey/Questionnaire" | import("@langchain/langgraph").OverwriteValue<"RCT" | "Cohort" | "Case-Control" | "Cross-Sectional" | "Focus-Group" | "Meta-Analysis" | "Systematic Review" | "Scoping Review" | "Retrospective Chart Review" | "Survey/Questionnaire" | undefined> | undefined, unknown>;
    irbReviewLevel: import("@langchain/langgraph").BaseChannel<"exempt" | "expedited" | "full_board" | undefined, "exempt" | "expedited" | "full_board" | import("@langchain/langgraph").OverwriteValue<"exempt" | "expedited" | "full_board" | undefined> | undefined, unknown>;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BaseChannel<import("@langchain/core/messages").BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], import("@langchain/core/messages").BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[] | import("@langchain/langgraph").OverwriteValue<import("@langchain/core/messages").BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>, unknown>;
    results: import("@langchain/langgraph").BaseChannel<Record<string, any>, Record<string, any> | import("@langchain/langgraph").OverwriteValue<Record<string, any>>, unknown>;
    errors: import("@langchain/langgraph").BaseChannel<any[], any[] | import("@langchain/langgraph").OverwriteValue<any[]>, unknown>;
    auditTrail: import("@langchain/langgraph").BaseChannel<string[], string[] | import("@langchain/langgraph").OverwriteValue<string[]>, unknown>;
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