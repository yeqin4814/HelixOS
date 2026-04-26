import { BaseMessage } from "@langchain/core/messages";
/**
 * Marketplace State (Agentic v5 — Blackwell Optimized)
 */
export declare const MarketplaceGraphState: import("@langchain/langgraph").AnnotationRoot<{
    request: import("@langchain/langgraph").LastValue<string>;
    intent: import("@langchain/langgraph").LastValue<string>;
    assets: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    toolResults: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    finalResponse: import("@langchain/langgraph").LastValue<string>;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BinaryOperatorAggregate<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
    results: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    errors: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    auditTrail: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
}>;
export type MarketplaceGraphType = typeof MarketplaceGraphState.State;
export declare const marketplaceGraph: import("@langchain/langgraph").CompiledStateGraph<import("@langchain/langgraph").StateType<{
    request: import("@langchain/langgraph").LastValue<string>;
    intent: import("@langchain/langgraph").LastValue<string>;
    assets: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    toolResults: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    finalResponse: import("@langchain/langgraph").LastValue<string>;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BinaryOperatorAggregate<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
    results: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    errors: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    auditTrail: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
}>, import("@langchain/langgraph").UpdateType<{
    request: import("@langchain/langgraph").LastValue<string>;
    intent: import("@langchain/langgraph").LastValue<string>;
    assets: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    toolResults: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    finalResponse: import("@langchain/langgraph").LastValue<string>;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BinaryOperatorAggregate<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
    results: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    errors: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    auditTrail: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
}>, "tools" | "__start__" | "router" | "fulfiller", {
    request: import("@langchain/langgraph").LastValue<string>;
    intent: import("@langchain/langgraph").LastValue<string>;
    assets: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    toolResults: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    finalResponse: import("@langchain/langgraph").LastValue<string>;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BinaryOperatorAggregate<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
    results: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    errors: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    auditTrail: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
}, {
    request: import("@langchain/langgraph").LastValue<string>;
    intent: import("@langchain/langgraph").LastValue<string>;
    assets: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    toolResults: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    finalResponse: import("@langchain/langgraph").LastValue<string>;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BinaryOperatorAggregate<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
    results: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    errors: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    auditTrail: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
}, import("@langchain/langgraph").StateDefinition>;
export declare function runMarketplaceGraph(request: string, threadId?: string): Promise<import("@langchain/langgraph").StateType<{
    request: import("@langchain/langgraph").LastValue<string>;
    intent: import("@langchain/langgraph").LastValue<string>;
    assets: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    toolResults: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    finalResponse: import("@langchain/langgraph").LastValue<string>;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BinaryOperatorAggregate<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
    results: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    errors: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    auditTrail: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
}>>;
//# sourceMappingURL=marketplace-graph.d.ts.map