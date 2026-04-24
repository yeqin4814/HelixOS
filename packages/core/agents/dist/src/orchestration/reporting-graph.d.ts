import { BaseMessage } from "@langchain/core/messages";
/**
 * Reporting State (Hardened v3 - LangChain)
 */
export declare const ReportingGraphState: import("@langchain/langgraph").AnnotationRoot<{
    studyId: import("@langchain/langgraph").LastValue<string>;
    studyTitle: import("@langchain/langgraph").LastValue<string>;
    resultsData: import("@langchain/langgraph").LastValue<any>;
    sections: import("@langchain/langgraph").BaseChannel<any[], any[] | import("@langchain/langgraph").OverwriteValue<any[]>, unknown>;
    abstract: import("@langchain/langgraph").LastValue<string>;
    complianceScore: import("@langchain/langgraph").LastValue<number>;
    signature: import("@langchain/langgraph").LastValue<string>;
    status: import("@langchain/langgraph").LastValue<"completed" | "failed" | "drafting" | "auditing" | "signing">;
    draft: import("@langchain/langgraph").LastValue<any>;
    signing: import("@langchain/langgraph").LastValue<any>;
    auditFeedback: import("@langchain/langgraph").BaseChannel<string[], string[] | import("@langchain/langgraph").OverwriteValue<string[]>, unknown>;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BaseChannel<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[] | import("@langchain/langgraph").OverwriteValue<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>, unknown>;
    results: import("@langchain/langgraph").BaseChannel<Record<string, any>, Record<string, any> | import("@langchain/langgraph").OverwriteValue<Record<string, any>>, unknown>;
    errors: import("@langchain/langgraph").BaseChannel<any[], any[] | import("@langchain/langgraph").OverwriteValue<any[]>, unknown>;
    auditTrail: import("@langchain/langgraph").BaseChannel<string[], string[] | import("@langchain/langgraph").OverwriteValue<string[]>, unknown>;
    finalResponse: import("@langchain/langgraph").LastValue<any>;
}>;
export declare const ReportingStateAnnotation: import("@langchain/langgraph").AnnotationRoot<{
    studyId: import("@langchain/langgraph").LastValue<string>;
    studyTitle: import("@langchain/langgraph").LastValue<string>;
    resultsData: import("@langchain/langgraph").LastValue<any>;
    sections: import("@langchain/langgraph").BaseChannel<any[], any[] | import("@langchain/langgraph").OverwriteValue<any[]>, unknown>;
    abstract: import("@langchain/langgraph").LastValue<string>;
    complianceScore: import("@langchain/langgraph").LastValue<number>;
    signature: import("@langchain/langgraph").LastValue<string>;
    status: import("@langchain/langgraph").LastValue<"completed" | "failed" | "drafting" | "auditing" | "signing">;
    draft: import("@langchain/langgraph").LastValue<any>;
    signing: import("@langchain/langgraph").LastValue<any>;
    auditFeedback: import("@langchain/langgraph").BaseChannel<string[], string[] | import("@langchain/langgraph").OverwriteValue<string[]>, unknown>;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BaseChannel<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[] | import("@langchain/langgraph").OverwriteValue<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>, unknown>;
    results: import("@langchain/langgraph").BaseChannel<Record<string, any>, Record<string, any> | import("@langchain/langgraph").OverwriteValue<Record<string, any>>, unknown>;
    errors: import("@langchain/langgraph").BaseChannel<any[], any[] | import("@langchain/langgraph").OverwriteValue<any[]>, unknown>;
    auditTrail: import("@langchain/langgraph").BaseChannel<string[], string[] | import("@langchain/langgraph").OverwriteValue<string[]>, unknown>;
    finalResponse: import("@langchain/langgraph").LastValue<any>;
}>;
export type ReportingGraphType = typeof ReportingGraphState.State;
export declare const reportingGraph: import("@langchain/langgraph").CompiledStateGraph<{
    studyId: string;
    studyTitle: string;
    resultsData: any;
    sections: any[];
    abstract: string;
    complianceScore: number;
    signature: string;
    status: "completed" | "failed" | "drafting" | "auditing" | "signing";
    draft: any;
    signing: any;
    auditFeedback: string[];
    requestId: string;
    messages: BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[];
    results: Record<string, any>;
    errors: any[];
    auditTrail: string[];
    finalResponse: any;
}, {
    studyId?: string | undefined;
    studyTitle?: string | undefined;
    resultsData?: any;
    sections?: any[] | import("@langchain/langgraph").OverwriteValue<any[]> | undefined;
    abstract?: string | undefined;
    complianceScore?: number | undefined;
    signature?: string | undefined;
    status?: "completed" | "failed" | "drafting" | "auditing" | "signing" | undefined;
    draft?: any;
    signing?: any;
    auditFeedback?: string[] | import("@langchain/langgraph").OverwriteValue<string[]> | undefined;
    requestId?: string | undefined;
    messages?: BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[] | import("@langchain/langgraph").OverwriteValue<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]> | undefined;
    results?: Record<string, any> | import("@langchain/langgraph").OverwriteValue<Record<string, any>> | undefined;
    errors?: any[] | import("@langchain/langgraph").OverwriteValue<any[]> | undefined;
    auditTrail?: string[] | import("@langchain/langgraph").OverwriteValue<string[]> | undefined;
    finalResponse?: any;
}, "__start__" | "audit" | "draft" | "sign", {
    studyId: import("@langchain/langgraph").LastValue<string>;
    studyTitle: import("@langchain/langgraph").LastValue<string>;
    resultsData: import("@langchain/langgraph").LastValue<any>;
    sections: import("@langchain/langgraph").BaseChannel<any[], any[] | import("@langchain/langgraph").OverwriteValue<any[]>, unknown>;
    abstract: import("@langchain/langgraph").LastValue<string>;
    complianceScore: import("@langchain/langgraph").LastValue<number>;
    signature: import("@langchain/langgraph").LastValue<string>;
    status: import("@langchain/langgraph").LastValue<"completed" | "failed" | "drafting" | "auditing" | "signing">;
    draft: import("@langchain/langgraph").LastValue<any>;
    signing: import("@langchain/langgraph").LastValue<any>;
    auditFeedback: import("@langchain/langgraph").BaseChannel<string[], string[] | import("@langchain/langgraph").OverwriteValue<string[]>, unknown>;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BaseChannel<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[] | import("@langchain/langgraph").OverwriteValue<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>, unknown>;
    results: import("@langchain/langgraph").BaseChannel<Record<string, any>, Record<string, any> | import("@langchain/langgraph").OverwriteValue<Record<string, any>>, unknown>;
    errors: import("@langchain/langgraph").BaseChannel<any[], any[] | import("@langchain/langgraph").OverwriteValue<any[]>, unknown>;
    auditTrail: import("@langchain/langgraph").BaseChannel<string[], string[] | import("@langchain/langgraph").OverwriteValue<string[]>, unknown>;
    finalResponse: import("@langchain/langgraph").LastValue<any>;
}, {
    studyId: import("@langchain/langgraph").LastValue<string>;
    studyTitle: import("@langchain/langgraph").LastValue<string>;
    resultsData: import("@langchain/langgraph").LastValue<any>;
    sections: import("@langchain/langgraph").BaseChannel<any[], any[] | import("@langchain/langgraph").OverwriteValue<any[]>, unknown>;
    abstract: import("@langchain/langgraph").LastValue<string>;
    complianceScore: import("@langchain/langgraph").LastValue<number>;
    signature: import("@langchain/langgraph").LastValue<string>;
    status: import("@langchain/langgraph").LastValue<"completed" | "failed" | "drafting" | "auditing" | "signing">;
    draft: import("@langchain/langgraph").LastValue<any>;
    signing: import("@langchain/langgraph").LastValue<any>;
    auditFeedback: import("@langchain/langgraph").BaseChannel<string[], string[] | import("@langchain/langgraph").OverwriteValue<string[]>, unknown>;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BaseChannel<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[] | import("@langchain/langgraph").OverwriteValue<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>, unknown>;
    results: import("@langchain/langgraph").BaseChannel<Record<string, any>, Record<string, any> | import("@langchain/langgraph").OverwriteValue<Record<string, any>>, unknown>;
    errors: import("@langchain/langgraph").BaseChannel<any[], any[] | import("@langchain/langgraph").OverwriteValue<any[]>, unknown>;
    auditTrail: import("@langchain/langgraph").BaseChannel<string[], string[] | import("@langchain/langgraph").OverwriteValue<string[]>, unknown>;
    finalResponse: import("@langchain/langgraph").LastValue<any>;
}, import("@langchain/langgraph").StateDefinition, {
    draft: {
        abstract: string;
        sections: any[];
        draft: {
            abstract: string;
            sections: {
                id: string;
                title: string;
                content: string;
                citations: string[];
            }[];
        };
        status: "auditing";
    };
    audit: import("@langchain/langgraph").UpdateType<{
        studyId: import("@langchain/langgraph").LastValue<string>;
        studyTitle: import("@langchain/langgraph").LastValue<string>;
        resultsData: import("@langchain/langgraph").LastValue<any>;
        sections: import("@langchain/langgraph").BaseChannel<any[], any[] | import("@langchain/langgraph").OverwriteValue<any[]>, unknown>;
        abstract: import("@langchain/langgraph").LastValue<string>;
        complianceScore: import("@langchain/langgraph").LastValue<number>;
        signature: import("@langchain/langgraph").LastValue<string>;
        status: import("@langchain/langgraph").LastValue<"completed" | "failed" | "drafting" | "auditing" | "signing">;
        draft: import("@langchain/langgraph").LastValue<any>;
        signing: import("@langchain/langgraph").LastValue<any>;
        auditFeedback: import("@langchain/langgraph").BaseChannel<string[], string[] | import("@langchain/langgraph").OverwriteValue<string[]>, unknown>;
        requestId: import("@langchain/langgraph").LastValue<string>;
        messages: import("@langchain/langgraph").BaseChannel<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[] | import("@langchain/langgraph").OverwriteValue<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>, unknown>;
        results: import("@langchain/langgraph").BaseChannel<Record<string, any>, Record<string, any> | import("@langchain/langgraph").OverwriteValue<Record<string, any>>, unknown>;
        errors: import("@langchain/langgraph").BaseChannel<any[], any[] | import("@langchain/langgraph").OverwriteValue<any[]>, unknown>;
        auditTrail: import("@langchain/langgraph").BaseChannel<string[], string[] | import("@langchain/langgraph").OverwriteValue<string[]>, unknown>;
        finalResponse: import("@langchain/langgraph").LastValue<any>;
    }>;
    sign: {
        signature: string;
        status: "completed";
        signing: {
            signature: string;
            finalStatus: string;
        };
    };
}, unknown, unknown>;
export declare function runReportingGraph(studyId: string, studyTitle: string, resultsData: any, threadId?: string): Promise<import("@langchain/langgraph").StateType<{
    studyId: import("@langchain/langgraph").LastValue<string>;
    studyTitle: import("@langchain/langgraph").LastValue<string>;
    resultsData: import("@langchain/langgraph").LastValue<any>;
    sections: import("@langchain/langgraph").BaseChannel<any[], any[] | import("@langchain/langgraph").OverwriteValue<any[]>, unknown>;
    abstract: import("@langchain/langgraph").LastValue<string>;
    complianceScore: import("@langchain/langgraph").LastValue<number>;
    signature: import("@langchain/langgraph").LastValue<string>;
    status: import("@langchain/langgraph").LastValue<"completed" | "failed" | "drafting" | "auditing" | "signing">;
    draft: import("@langchain/langgraph").LastValue<any>;
    signing: import("@langchain/langgraph").LastValue<any>;
    auditFeedback: import("@langchain/langgraph").BaseChannel<string[], string[] | import("@langchain/langgraph").OverwriteValue<string[]>, unknown>;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BaseChannel<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[] | import("@langchain/langgraph").OverwriteValue<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>, unknown>;
    results: import("@langchain/langgraph").BaseChannel<Record<string, any>, Record<string, any> | import("@langchain/langgraph").OverwriteValue<Record<string, any>>, unknown>;
    errors: import("@langchain/langgraph").BaseChannel<any[], any[] | import("@langchain/langgraph").OverwriteValue<any[]>, unknown>;
    auditTrail: import("@langchain/langgraph").BaseChannel<string[], string[] | import("@langchain/langgraph").OverwriteValue<string[]>, unknown>;
    finalResponse: import("@langchain/langgraph").LastValue<any>;
}>>;
//# sourceMappingURL=reporting-graph.d.ts.map