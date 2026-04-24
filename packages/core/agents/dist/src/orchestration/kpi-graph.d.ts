import { BaseMessage, AIMessage } from "@langchain/core/messages";
/**
 * KPIGraphState (Hardened v3 - LangChain)
 */
export declare const KPIGraphState: import("@langchain/langgraph").AnnotationRoot<{
    intent: import("@langchain/langgraph").LastValue<"unknown" | "query" | "alert" | "forecast">;
    telemetry: import("@langchain/langgraph").BaseChannel<Record<string, any>, Record<string, any> | import("@langchain/langgraph").OverwriteValue<Record<string, any>>, unknown>;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BaseChannel<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[] | import("@langchain/langgraph").OverwriteValue<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>, unknown>;
    results: import("@langchain/langgraph").BaseChannel<Record<string, any>, Record<string, any> | import("@langchain/langgraph").OverwriteValue<Record<string, any>>, unknown>;
    errors: import("@langchain/langgraph").BaseChannel<any[], any[] | import("@langchain/langgraph").OverwriteValue<any[]>, unknown>;
    auditTrail: import("@langchain/langgraph").BaseChannel<string[], string[] | import("@langchain/langgraph").OverwriteValue<string[]>, unknown>;
    finalResponse: import("@langchain/langgraph").LastValue<any>;
}>;
export type KPIGraphType = typeof KPIGraphState.State;
export declare const kpiGraph: import("@langchain/langgraph").CompiledStateGraph<{
    intent: "unknown" | "query" | "alert" | "forecast";
    telemetry: Record<string, any>;
    requestId: string;
    messages: BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[];
    results: Record<string, any>;
    errors: any[];
    auditTrail: string[];
    finalResponse: any;
}, {
    intent?: "unknown" | "query" | "alert" | "forecast" | undefined;
    telemetry?: Record<string, any> | import("@langchain/langgraph").OverwriteValue<Record<string, any>> | undefined;
    requestId?: string | undefined;
    messages?: BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[] | import("@langchain/langgraph").OverwriteValue<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]> | undefined;
    results?: Record<string, any> | import("@langchain/langgraph").OverwriteValue<Record<string, any>> | undefined;
    errors?: any[] | import("@langchain/langgraph").OverwriteValue<any[]> | undefined;
    auditTrail?: string[] | import("@langchain/langgraph").OverwriteValue<string[]> | undefined;
    finalResponse?: any;
}, "dispatch" | "__start__" | "synthesis" | "classifyKPI", {
    intent: import("@langchain/langgraph").LastValue<"unknown" | "query" | "alert" | "forecast">;
    telemetry: import("@langchain/langgraph").BaseChannel<Record<string, any>, Record<string, any> | import("@langchain/langgraph").OverwriteValue<Record<string, any>>, unknown>;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BaseChannel<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[] | import("@langchain/langgraph").OverwriteValue<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>, unknown>;
    results: import("@langchain/langgraph").BaseChannel<Record<string, any>, Record<string, any> | import("@langchain/langgraph").OverwriteValue<Record<string, any>>, unknown>;
    errors: import("@langchain/langgraph").BaseChannel<any[], any[] | import("@langchain/langgraph").OverwriteValue<any[]>, unknown>;
    auditTrail: import("@langchain/langgraph").BaseChannel<string[], string[] | import("@langchain/langgraph").OverwriteValue<string[]>, unknown>;
    finalResponse: import("@langchain/langgraph").LastValue<any>;
}, {
    intent: import("@langchain/langgraph").LastValue<"unknown" | "query" | "alert" | "forecast">;
    telemetry: import("@langchain/langgraph").BaseChannel<Record<string, any>, Record<string, any> | import("@langchain/langgraph").OverwriteValue<Record<string, any>>, unknown>;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BaseChannel<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[] | import("@langchain/langgraph").OverwriteValue<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>, unknown>;
    results: import("@langchain/langgraph").BaseChannel<Record<string, any>, Record<string, any> | import("@langchain/langgraph").OverwriteValue<Record<string, any>>, unknown>;
    errors: import("@langchain/langgraph").BaseChannel<any[], any[] | import("@langchain/langgraph").OverwriteValue<any[]>, unknown>;
    auditTrail: import("@langchain/langgraph").BaseChannel<string[], string[] | import("@langchain/langgraph").OverwriteValue<string[]>, unknown>;
    finalResponse: import("@langchain/langgraph").LastValue<any>;
}, import("@langchain/langgraph").StateDefinition, {
    classifyKPI: {
        intent: "unknown" | "query" | "alert" | "forecast";
        messages: AIMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>>[];
    };
    dispatch: {
        results: Record<string, any>;
    };
    synthesis: {
        messages: import("@langchain/core/messages").AIMessageChunk<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>>[];
        telemetry: {
            endTime: number;
        };
    };
}, unknown, unknown>;
export declare function runKPIGraph(message: string, threadId?: string): Promise<import("@langchain/langgraph").StateType<{
    intent: import("@langchain/langgraph").LastValue<"unknown" | "query" | "alert" | "forecast">;
    telemetry: import("@langchain/langgraph").BaseChannel<Record<string, any>, Record<string, any> | import("@langchain/langgraph").OverwriteValue<Record<string, any>>, unknown>;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BaseChannel<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[] | import("@langchain/langgraph").OverwriteValue<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>, unknown>;
    results: import("@langchain/langgraph").BaseChannel<Record<string, any>, Record<string, any> | import("@langchain/langgraph").OverwriteValue<Record<string, any>>, unknown>;
    errors: import("@langchain/langgraph").BaseChannel<any[], any[] | import("@langchain/langgraph").OverwriteValue<any[]>, unknown>;
    auditTrail: import("@langchain/langgraph").BaseChannel<string[], string[] | import("@langchain/langgraph").OverwriteValue<string[]>, unknown>;
    finalResponse: import("@langchain/langgraph").LastValue<any>;
}>>;
//# sourceMappingURL=kpi-graph.d.ts.map