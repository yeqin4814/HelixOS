import { BaseMessage } from "@langchain/core/messages";
/**
 * Enterprise Evidence Graph State (Hardened v3 - LangChain)
 */
export declare const EvidenceGraphState: import("@langchain/langgraph").AnnotationRoot<{
    request: import("@langchain/langgraph").LastValue<string>;
    intent: import("@langchain/langgraph").LastValue<"unknown" | "design" | "analytics" | "reporting" | "scoring">;
    tokenUsage: import("@langchain/langgraph").BinaryOperatorAggregate<number, number>;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BinaryOperatorAggregate<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
    results: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    errors: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    auditTrail: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
    finalResponse: import("@langchain/langgraph").LastValue<any>;
}>;
export type EvidenceGraphType = typeof EvidenceGraphState.State;
export declare const evidenceGraph: import("@langchain/langgraph").CompiledStateGraph<import("@langchain/langgraph").StateType<{
    request: import("@langchain/langgraph").LastValue<string>;
    intent: import("@langchain/langgraph").LastValue<"unknown" | "design" | "analytics" | "reporting" | "scoring">;
    tokenUsage: import("@langchain/langgraph").BinaryOperatorAggregate<number, number>;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BinaryOperatorAggregate<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
    results: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    errors: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    auditTrail: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
    finalResponse: import("@langchain/langgraph").LastValue<any>;
}>, import("@langchain/langgraph").UpdateType<{
    request: import("@langchain/langgraph").LastValue<string>;
    intent: import("@langchain/langgraph").LastValue<"unknown" | "design" | "analytics" | "reporting" | "scoring">;
    tokenUsage: import("@langchain/langgraph").BinaryOperatorAggregate<number, number>;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BinaryOperatorAggregate<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
    results: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    errors: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    auditTrail: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
    finalResponse: import("@langchain/langgraph").LastValue<any>;
}>, "__start__" | "dispatch" | "synthesize" | "classify", {
    request: import("@langchain/langgraph").LastValue<string>;
    intent: import("@langchain/langgraph").LastValue<"unknown" | "design" | "analytics" | "reporting" | "scoring">;
    tokenUsage: import("@langchain/langgraph").BinaryOperatorAggregate<number, number>;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BinaryOperatorAggregate<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
    results: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    errors: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    auditTrail: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
    finalResponse: import("@langchain/langgraph").LastValue<any>;
}, {
    request: import("@langchain/langgraph").LastValue<string>;
    intent: import("@langchain/langgraph").LastValue<"unknown" | "design" | "analytics" | "reporting" | "scoring">;
    tokenUsage: import("@langchain/langgraph").BinaryOperatorAggregate<number, number>;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BinaryOperatorAggregate<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
    results: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    errors: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    auditTrail: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
    finalResponse: import("@langchain/langgraph").LastValue<any>;
}, import("@langchain/langgraph").StateDefinition>;
export declare function runEvidenceGraph(request: string, threadId?: string): Promise<import("@langchain/langgraph").StateType<{
    request: import("@langchain/langgraph").LastValue<string>;
    intent: import("@langchain/langgraph").LastValue<"unknown" | "design" | "analytics" | "reporting" | "scoring">;
    tokenUsage: import("@langchain/langgraph").BinaryOperatorAggregate<number, number>;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BinaryOperatorAggregate<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
    results: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    errors: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    auditTrail: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
    finalResponse: import("@langchain/langgraph").LastValue<any>;
}>>;
//# sourceMappingURL=evidence-graph.d.ts.map