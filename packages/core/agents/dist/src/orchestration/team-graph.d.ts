import { BaseMessage } from "@langchain/core/messages";
/**
 * Team Orchestration State (Hardened v3 - LangChain)
 */
export declare const TeamGraphState: import("@langchain/langgraph").AnnotationRoot<{
    directive: import("@langchain/langgraph").LastValue<string>;
    missionId: import("@langchain/langgraph").BinaryOperatorAggregate<string, string>;
    plan: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    summary: import("@langchain/langgraph").LastValue<string>;
    metrics: import("@langchain/langgraph").LastValue<any>;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BinaryOperatorAggregate<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
    results: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    errors: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    auditTrail: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
    finalResponse: import("@langchain/langgraph").LastValue<any>;
}>;
export type TeamGraphType = typeof TeamGraphState.State;
export declare const teamGraph: import("@langchain/langgraph").CompiledStateGraph<import("@langchain/langgraph").StateType<{
    directive: import("@langchain/langgraph").LastValue<string>;
    missionId: import("@langchain/langgraph").BinaryOperatorAggregate<string, string>;
    plan: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    summary: import("@langchain/langgraph").LastValue<string>;
    metrics: import("@langchain/langgraph").LastValue<any>;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BinaryOperatorAggregate<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
    results: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    errors: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    auditTrail: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
    finalResponse: import("@langchain/langgraph").LastValue<any>;
}>, import("@langchain/langgraph").UpdateType<{
    directive: import("@langchain/langgraph").LastValue<string>;
    missionId: import("@langchain/langgraph").BinaryOperatorAggregate<string, string>;
    plan: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    summary: import("@langchain/langgraph").LastValue<string>;
    metrics: import("@langchain/langgraph").LastValue<any>;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BinaryOperatorAggregate<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
    results: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    errors: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    auditTrail: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
    finalResponse: import("@langchain/langgraph").LastValue<any>;
}>, "execute" | "__start__" | "synthesize" | "decompose" | "collect", {
    directive: import("@langchain/langgraph").LastValue<string>;
    missionId: import("@langchain/langgraph").BinaryOperatorAggregate<string, string>;
    plan: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    summary: import("@langchain/langgraph").LastValue<string>;
    metrics: import("@langchain/langgraph").LastValue<any>;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BinaryOperatorAggregate<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
    results: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    errors: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    auditTrail: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
    finalResponse: import("@langchain/langgraph").LastValue<any>;
}, {
    directive: import("@langchain/langgraph").LastValue<string>;
    missionId: import("@langchain/langgraph").BinaryOperatorAggregate<string, string>;
    plan: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    summary: import("@langchain/langgraph").LastValue<string>;
    metrics: import("@langchain/langgraph").LastValue<any>;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BinaryOperatorAggregate<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
    results: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    errors: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    auditTrail: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
    finalResponse: import("@langchain/langgraph").LastValue<any>;
}, import("@langchain/langgraph").StateDefinition>;
export declare function runTeamGraph(directive: string, threadId?: string): Promise<import("@langchain/langgraph").StateType<{
    directive: import("@langchain/langgraph").LastValue<string>;
    missionId: import("@langchain/langgraph").BinaryOperatorAggregate<string, string>;
    plan: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    summary: import("@langchain/langgraph").LastValue<string>;
    metrics: import("@langchain/langgraph").LastValue<any>;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BinaryOperatorAggregate<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
    results: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    errors: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    auditTrail: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
    finalResponse: import("@langchain/langgraph").LastValue<any>;
}>>;
//# sourceMappingURL=team-graph.d.ts.map