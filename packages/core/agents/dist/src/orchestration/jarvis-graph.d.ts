import { BaseMessage } from "@langchain/core/messages";
/**
 * JARVIS State — Persistent CDO Command Context (Hardened v3 - LangChain)
 */
export declare const JarvisGraphState: import("@langchain/langgraph").AnnotationRoot<{
    request: import("@langchain/langgraph").LastValue<string>;
    threadId: import("@langchain/langgraph").LastValue<string>;
    intent: import("@langchain/langgraph").LastValue<"unknown" | "query" | "action" | "briefing">;
    agentResponses: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    cards: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    summary: import("@langchain/langgraph").LastValue<string>;
    suggestedFollowUps: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
    finalResponse: import("@langchain/langgraph").LastValue<{
        cards: {
            type: "recommendation" | "alert" | "insight" | "metric" | "decision";
            priority: "low" | "medium" | "high" | "critical";
            agentId: "kpi" | "quality" | "policy" | "brokerage" | "access" | "semantic" | "team";
            title: string;
            body: string;
            actionLabel?: string | undefined;
            data?: Record<string, any> | undefined;
            reasoning?: string | undefined;
            timestamp?: string | undefined;
        }[];
        summary: string;
        suggestedFollowUps: string[];
    }>;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BinaryOperatorAggregate<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
    results: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    errors: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    auditTrail: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
}>;
export type JarvisGraphType = typeof JarvisGraphState.State;
export declare const jarvisGraph: import("@langchain/langgraph").CompiledStateGraph<import("@langchain/langgraph").StateType<{
    request: import("@langchain/langgraph").LastValue<string>;
    threadId: import("@langchain/langgraph").LastValue<string>;
    intent: import("@langchain/langgraph").LastValue<"unknown" | "query" | "action" | "briefing">;
    agentResponses: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    cards: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    summary: import("@langchain/langgraph").LastValue<string>;
    suggestedFollowUps: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
    finalResponse: import("@langchain/langgraph").LastValue<{
        cards: {
            type: "recommendation" | "alert" | "insight" | "metric" | "decision";
            priority: "low" | "medium" | "high" | "critical";
            agentId: "kpi" | "quality" | "policy" | "brokerage" | "access" | "semantic" | "team";
            title: string;
            body: string;
            actionLabel?: string | undefined;
            data?: Record<string, any> | undefined;
            reasoning?: string | undefined;
            timestamp?: string | undefined;
        }[];
        summary: string;
        suggestedFollowUps: string[];
    }>;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BinaryOperatorAggregate<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
    results: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    errors: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    auditTrail: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
}>, import("@langchain/langgraph").UpdateType<{
    request: import("@langchain/langgraph").LastValue<string>;
    threadId: import("@langchain/langgraph").LastValue<string>;
    intent: import("@langchain/langgraph").LastValue<"unknown" | "query" | "action" | "briefing">;
    agentResponses: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    cards: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    summary: import("@langchain/langgraph").LastValue<string>;
    suggestedFollowUps: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
    finalResponse: import("@langchain/langgraph").LastValue<{
        cards: {
            type: "recommendation" | "alert" | "insight" | "metric" | "decision";
            priority: "low" | "medium" | "high" | "critical";
            agentId: "kpi" | "quality" | "policy" | "brokerage" | "access" | "semantic" | "team";
            title: string;
            body: string;
            actionLabel?: string | undefined;
            data?: Record<string, any> | undefined;
            reasoning?: string | undefined;
            timestamp?: string | undefined;
        }[];
        summary: string;
        suggestedFollowUps: string[];
    }>;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BinaryOperatorAggregate<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
    results: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    errors: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    auditTrail: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
}>, "__start__" | "router" | "dispatch" | "synthesize", {
    request: import("@langchain/langgraph").LastValue<string>;
    threadId: import("@langchain/langgraph").LastValue<string>;
    intent: import("@langchain/langgraph").LastValue<"unknown" | "query" | "action" | "briefing">;
    agentResponses: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    cards: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    summary: import("@langchain/langgraph").LastValue<string>;
    suggestedFollowUps: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
    finalResponse: import("@langchain/langgraph").LastValue<{
        cards: {
            type: "recommendation" | "alert" | "insight" | "metric" | "decision";
            priority: "low" | "medium" | "high" | "critical";
            agentId: "kpi" | "quality" | "policy" | "brokerage" | "access" | "semantic" | "team";
            title: string;
            body: string;
            actionLabel?: string | undefined;
            data?: Record<string, any> | undefined;
            reasoning?: string | undefined;
            timestamp?: string | undefined;
        }[];
        summary: string;
        suggestedFollowUps: string[];
    }>;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BinaryOperatorAggregate<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
    results: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    errors: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    auditTrail: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
}, {
    request: import("@langchain/langgraph").LastValue<string>;
    threadId: import("@langchain/langgraph").LastValue<string>;
    intent: import("@langchain/langgraph").LastValue<"unknown" | "query" | "action" | "briefing">;
    agentResponses: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    cards: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    summary: import("@langchain/langgraph").LastValue<string>;
    suggestedFollowUps: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
    finalResponse: import("@langchain/langgraph").LastValue<{
        cards: {
            type: "recommendation" | "alert" | "insight" | "metric" | "decision";
            priority: "low" | "medium" | "high" | "critical";
            agentId: "kpi" | "quality" | "policy" | "brokerage" | "access" | "semantic" | "team";
            title: string;
            body: string;
            actionLabel?: string | undefined;
            data?: Record<string, any> | undefined;
            reasoning?: string | undefined;
            timestamp?: string | undefined;
        }[];
        summary: string;
        suggestedFollowUps: string[];
    }>;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BinaryOperatorAggregate<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
    results: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    errors: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    auditTrail: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
}, import("@langchain/langgraph").StateDefinition>;
export declare function runJarvisGraph(request: string, threadId?: string): Promise<import("@langchain/langgraph").StateType<{
    request: import("@langchain/langgraph").LastValue<string>;
    threadId: import("@langchain/langgraph").LastValue<string>;
    intent: import("@langchain/langgraph").LastValue<"unknown" | "query" | "action" | "briefing">;
    agentResponses: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    cards: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    summary: import("@langchain/langgraph").LastValue<string>;
    suggestedFollowUps: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
    finalResponse: import("@langchain/langgraph").LastValue<{
        cards: {
            type: "recommendation" | "alert" | "insight" | "metric" | "decision";
            priority: "low" | "medium" | "high" | "critical";
            agentId: "kpi" | "quality" | "policy" | "brokerage" | "access" | "semantic" | "team";
            title: string;
            body: string;
            actionLabel?: string | undefined;
            data?: Record<string, any> | undefined;
            reasoning?: string | undefined;
            timestamp?: string | undefined;
        }[];
        summary: string;
        suggestedFollowUps: string[];
    }>;
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BinaryOperatorAggregate<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
    results: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    errors: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    auditTrail: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
}>>;
//# sourceMappingURL=jarvis-graph.d.ts.map