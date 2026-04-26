import { BaseMessage } from "@langchain/core/messages";
/**
 * KPIGraphState (Hardened v3 - LangChain)
 */
export declare const KPIGraphState: import("@langchain/langgraph").AnnotationRoot<{
    intent: import("@langchain/langgraph").LastValue<"unknown" | "query" | "alert" | "forecast">;
    telemetry: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BinaryOperatorAggregate<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
    results: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    errors: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    auditTrail: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
    finalResponse: import("@langchain/langgraph").LastValue<any>;
}>;
export type KPIGraphType = typeof KPIGraphState.State;
export declare const kpiGraph: import("@langchain/langgraph").CompiledStateGraph<import("@langchain/langgraph").StateType<{
    intent: import("@langchain/langgraph").LastValue<"unknown" | "query" | "alert" | "forecast">;
    telemetry: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BinaryOperatorAggregate<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
    results: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    errors: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    auditTrail: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
    finalResponse: import("@langchain/langgraph").LastValue<any>;
}>, import("@langchain/langgraph").UpdateType<{
    intent: import("@langchain/langgraph").LastValue<"unknown" | "query" | "alert" | "forecast">;
    telemetry: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BinaryOperatorAggregate<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
    results: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    errors: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    auditTrail: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
    finalResponse: import("@langchain/langgraph").LastValue<any>;
}>, "synthesis" | "__start__" | "dispatch" | "classifyKPI", {
    intent: import("@langchain/langgraph").LastValue<"unknown" | "query" | "alert" | "forecast">;
    telemetry: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BinaryOperatorAggregate<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
    results: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    errors: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    auditTrail: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
    finalResponse: import("@langchain/langgraph").LastValue<any>;
}, {
    intent: import("@langchain/langgraph").LastValue<"unknown" | "query" | "alert" | "forecast">;
    telemetry: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BinaryOperatorAggregate<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
    results: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    errors: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    auditTrail: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
    finalResponse: import("@langchain/langgraph").LastValue<any>;
}, import("@langchain/langgraph").StateDefinition>;
export declare function runKPIGraph(message: string, threadId?: string): Promise<import("@langchain/langgraph").StateType<{
    intent: import("@langchain/langgraph").LastValue<"unknown" | "query" | "alert" | "forecast">;
    telemetry: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BinaryOperatorAggregate<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
    results: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    errors: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    auditTrail: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
    finalResponse: import("@langchain/langgraph").LastValue<any>;
}>>;
//# sourceMappingURL=kpi-graph.d.ts.map