import { BaseMessage } from "@langchain/core/messages";
/**
 * Insights State (Hardened v3 - LangChain)
 */
export declare const InsightsGraphState: import("@langchain/langgraph").AnnotationRoot<{
    intent: import("@langchain/langgraph").LastValue<"unknown" | "concierge" | "simulator" | "artist" | "storyteller">;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BinaryOperatorAggregate<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
    results: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    errors: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    auditTrail: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
    finalResponse: import("@langchain/langgraph").LastValue<any>;
}>;
export type InsightsGraphType = typeof InsightsGraphState.State;
export declare const insightsGraph: import("@langchain/langgraph").CompiledStateGraph<import("@langchain/langgraph").StateType<{
    intent: import("@langchain/langgraph").LastValue<"unknown" | "concierge" | "simulator" | "artist" | "storyteller">;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BinaryOperatorAggregate<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
    results: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    errors: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    auditTrail: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
    finalResponse: import("@langchain/langgraph").LastValue<any>;
}>, import("@langchain/langgraph").UpdateType<{
    intent: import("@langchain/langgraph").LastValue<"unknown" | "concierge" | "simulator" | "artist" | "storyteller">;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BinaryOperatorAggregate<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
    results: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    errors: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    auditTrail: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
    finalResponse: import("@langchain/langgraph").LastValue<any>;
}>, "execute" | "__start__" | "router", {
    intent: import("@langchain/langgraph").LastValue<"unknown" | "concierge" | "simulator" | "artist" | "storyteller">;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BinaryOperatorAggregate<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
    results: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    errors: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    auditTrail: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
    finalResponse: import("@langchain/langgraph").LastValue<any>;
}, {
    intent: import("@langchain/langgraph").LastValue<"unknown" | "concierge" | "simulator" | "artist" | "storyteller">;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BinaryOperatorAggregate<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
    results: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    errors: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    auditTrail: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
    finalResponse: import("@langchain/langgraph").LastValue<any>;
}, import("@langchain/langgraph").StateDefinition>;
export declare function runInsightsGraph(message: string, threadId?: string): Promise<import("@langchain/langgraph").StateType<{
    intent: import("@langchain/langgraph").LastValue<"unknown" | "concierge" | "simulator" | "artist" | "storyteller">;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BinaryOperatorAggregate<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
    results: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    errors: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    auditTrail: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
    finalResponse: import("@langchain/langgraph").LastValue<any>;
}>>;
//# sourceMappingURL=insights-graph.d.ts.map