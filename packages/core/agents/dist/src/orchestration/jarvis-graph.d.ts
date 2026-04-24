import { BaseMessage } from "@langchain/core/messages";
/**
 * JARVIS State — Persistent CDO Command Context (Hardened v3 - LangChain)
 */
export declare const JarvisGraphState: import("@langchain/langgraph").AnnotationRoot<{
    request: import("@langchain/langgraph").LastValue<string>;
    threadId: import("@langchain/langgraph").LastValue<string>;
    intent: import("@langchain/langgraph").LastValue<"unknown" | "action" | "query" | "briefing">;
    agentResponses: import("@langchain/langgraph").BaseChannel<Record<string, any>, Record<string, any> | import("@langchain/langgraph").OverwriteValue<Record<string, any>>, unknown>;
    cards: import("@langchain/langgraph").BaseChannel<any[], any[] | import("@langchain/langgraph").OverwriteValue<any[]>, unknown>;
    summary: import("@langchain/langgraph").LastValue<string>;
    suggestedFollowUps: import("@langchain/langgraph").BaseChannel<string[], string[] | import("@langchain/langgraph").OverwriteValue<string[]>, unknown>;
    finalResponse: import("@langchain/langgraph").LastValue<{
        cards: {
            type: "recommendation" | "alert" | "insight" | "metric" | "decision";
            priority: "high" | "low" | "medium" | "critical";
            agentId: "quality" | "policy" | "kpi" | "brokerage" | "access" | "semantic" | "team";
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
    messages: import("@langchain/langgraph").BaseChannel<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[] | import("@langchain/langgraph").OverwriteValue<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>, unknown>;
    results: import("@langchain/langgraph").BaseChannel<Record<string, any>, Record<string, any> | import("@langchain/langgraph").OverwriteValue<Record<string, any>>, unknown>;
    errors: import("@langchain/langgraph").BaseChannel<any[], any[] | import("@langchain/langgraph").OverwriteValue<any[]>, unknown>;
    auditTrail: import("@langchain/langgraph").BaseChannel<string[], string[] | import("@langchain/langgraph").OverwriteValue<string[]>, unknown>;
}>;
export type JarvisGraphType = typeof JarvisGraphState.State;
export declare const jarvisGraph: import("@langchain/langgraph").CompiledStateGraph<{
    request: string;
    threadId: string;
    intent: "unknown" | "action" | "query" | "briefing";
    agentResponses: Record<string, any>;
    cards: any[];
    summary: string;
    suggestedFollowUps: string[];
    finalResponse: {
        cards: {
            type: "recommendation" | "alert" | "insight" | "metric" | "decision";
            priority: "high" | "low" | "medium" | "critical";
            agentId: "quality" | "policy" | "kpi" | "brokerage" | "access" | "semantic" | "team";
            title: string;
            body: string;
            actionLabel?: string | undefined;
            data?: Record<string, any> | undefined;
            reasoning?: string | undefined;
            timestamp?: string | undefined;
        }[];
        summary: string;
        suggestedFollowUps: string[];
    };
    requestId: string;
    messages: BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[];
    results: Record<string, any>;
    errors: any[];
    auditTrail: string[];
}, {
    request?: string | undefined;
    threadId?: string | undefined;
    intent?: "unknown" | "action" | "query" | "briefing" | undefined;
    agentResponses?: Record<string, any> | import("@langchain/langgraph").OverwriteValue<Record<string, any>> | undefined;
    cards?: any[] | import("@langchain/langgraph").OverwriteValue<any[]> | undefined;
    summary?: string | undefined;
    suggestedFollowUps?: string[] | import("@langchain/langgraph").OverwriteValue<string[]> | undefined;
    finalResponse?: {
        cards: {
            type: "recommendation" | "alert" | "insight" | "metric" | "decision";
            priority: "high" | "low" | "medium" | "critical";
            agentId: "quality" | "policy" | "kpi" | "brokerage" | "access" | "semantic" | "team";
            title: string;
            body: string;
            actionLabel?: string | undefined;
            data?: Record<string, any> | undefined;
            reasoning?: string | undefined;
            timestamp?: string | undefined;
        }[];
        summary: string;
        suggestedFollowUps: string[];
    } | undefined;
    requestId?: string | undefined;
    messages?: BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[] | import("@langchain/langgraph").OverwriteValue<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]> | undefined;
    results?: Record<string, any> | import("@langchain/langgraph").OverwriteValue<Record<string, any>> | undefined;
    errors?: any[] | import("@langchain/langgraph").OverwriteValue<any[]> | undefined;
    auditTrail?: string[] | import("@langchain/langgraph").OverwriteValue<string[]> | undefined;
}, "dispatch" | "synthesize" | "__start__" | "router", {
    request: import("@langchain/langgraph").LastValue<string>;
    threadId: import("@langchain/langgraph").LastValue<string>;
    intent: import("@langchain/langgraph").LastValue<"unknown" | "action" | "query" | "briefing">;
    agentResponses: import("@langchain/langgraph").BaseChannel<Record<string, any>, Record<string, any> | import("@langchain/langgraph").OverwriteValue<Record<string, any>>, unknown>;
    cards: import("@langchain/langgraph").BaseChannel<any[], any[] | import("@langchain/langgraph").OverwriteValue<any[]>, unknown>;
    summary: import("@langchain/langgraph").LastValue<string>;
    suggestedFollowUps: import("@langchain/langgraph").BaseChannel<string[], string[] | import("@langchain/langgraph").OverwriteValue<string[]>, unknown>;
    finalResponse: import("@langchain/langgraph").LastValue<{
        cards: {
            type: "recommendation" | "alert" | "insight" | "metric" | "decision";
            priority: "high" | "low" | "medium" | "critical";
            agentId: "quality" | "policy" | "kpi" | "brokerage" | "access" | "semantic" | "team";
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
    messages: import("@langchain/langgraph").BaseChannel<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[] | import("@langchain/langgraph").OverwriteValue<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>, unknown>;
    results: import("@langchain/langgraph").BaseChannel<Record<string, any>, Record<string, any> | import("@langchain/langgraph").OverwriteValue<Record<string, any>>, unknown>;
    errors: import("@langchain/langgraph").BaseChannel<any[], any[] | import("@langchain/langgraph").OverwriteValue<any[]>, unknown>;
    auditTrail: import("@langchain/langgraph").BaseChannel<string[], string[] | import("@langchain/langgraph").OverwriteValue<string[]>, unknown>;
}, {
    request: import("@langchain/langgraph").LastValue<string>;
    threadId: import("@langchain/langgraph").LastValue<string>;
    intent: import("@langchain/langgraph").LastValue<"unknown" | "action" | "query" | "briefing">;
    agentResponses: import("@langchain/langgraph").BaseChannel<Record<string, any>, Record<string, any> | import("@langchain/langgraph").OverwriteValue<Record<string, any>>, unknown>;
    cards: import("@langchain/langgraph").BaseChannel<any[], any[] | import("@langchain/langgraph").OverwriteValue<any[]>, unknown>;
    summary: import("@langchain/langgraph").LastValue<string>;
    suggestedFollowUps: import("@langchain/langgraph").BaseChannel<string[], string[] | import("@langchain/langgraph").OverwriteValue<string[]>, unknown>;
    finalResponse: import("@langchain/langgraph").LastValue<{
        cards: {
            type: "recommendation" | "alert" | "insight" | "metric" | "decision";
            priority: "high" | "low" | "medium" | "critical";
            agentId: "quality" | "policy" | "kpi" | "brokerage" | "access" | "semantic" | "team";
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
    messages: import("@langchain/langgraph").BaseChannel<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[] | import("@langchain/langgraph").OverwriteValue<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>, unknown>;
    results: import("@langchain/langgraph").BaseChannel<Record<string, any>, Record<string, any> | import("@langchain/langgraph").OverwriteValue<Record<string, any>>, unknown>;
    errors: import("@langchain/langgraph").BaseChannel<any[], any[] | import("@langchain/langgraph").OverwriteValue<any[]>, unknown>;
    auditTrail: import("@langchain/langgraph").BaseChannel<string[], string[] | import("@langchain/langgraph").OverwriteValue<string[]>, unknown>;
}, import("@langchain/langgraph").StateDefinition, {
    router: {
        intent: "unknown" | "action" | "query" | "briefing";
        agentResponses: {
            _targetedAgents: string[];
        };
    };
    dispatch: {
        agentResponses: any;
    };
    synthesize: {
        finalResponse: {
            cards: {
                type: "recommendation" | "alert" | "insight" | "metric" | "decision";
                priority: "high" | "low" | "medium" | "critical";
                agentId: "quality" | "policy" | "kpi" | "brokerage" | "access" | "semantic" | "team";
                title: string;
                body: string;
                actionLabel?: string | undefined;
                data?: Record<string, any> | undefined;
                reasoning?: string | undefined;
                timestamp?: string | undefined;
            }[];
            summary: string;
            suggestedFollowUps: string[];
        };
        summary: string;
        cards: {
            type: "recommendation" | "alert" | "insight" | "metric" | "decision";
            priority: "high" | "low" | "medium" | "critical";
            agentId: "quality" | "policy" | "kpi" | "brokerage" | "access" | "semantic" | "team";
            title: string;
            body: string;
            actionLabel?: string | undefined;
            data?: Record<string, any> | undefined;
            reasoning?: string | undefined;
            timestamp?: string | undefined;
        }[];
        suggestedFollowUps: string[];
    };
}, unknown, unknown>;
export declare function runJarvisGraph(request: string, threadId?: string): Promise<import("@langchain/langgraph").StateType<{
    request: import("@langchain/langgraph").LastValue<string>;
    threadId: import("@langchain/langgraph").LastValue<string>;
    intent: import("@langchain/langgraph").LastValue<"unknown" | "action" | "query" | "briefing">;
    agentResponses: import("@langchain/langgraph").BaseChannel<Record<string, any>, Record<string, any> | import("@langchain/langgraph").OverwriteValue<Record<string, any>>, unknown>;
    cards: import("@langchain/langgraph").BaseChannel<any[], any[] | import("@langchain/langgraph").OverwriteValue<any[]>, unknown>;
    summary: import("@langchain/langgraph").LastValue<string>;
    suggestedFollowUps: import("@langchain/langgraph").BaseChannel<string[], string[] | import("@langchain/langgraph").OverwriteValue<string[]>, unknown>;
    finalResponse: import("@langchain/langgraph").LastValue<{
        cards: {
            type: "recommendation" | "alert" | "insight" | "metric" | "decision";
            priority: "high" | "low" | "medium" | "critical";
            agentId: "quality" | "policy" | "kpi" | "brokerage" | "access" | "semantic" | "team";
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
    messages: import("@langchain/langgraph").BaseChannel<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[] | import("@langchain/langgraph").OverwriteValue<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>, unknown>;
    results: import("@langchain/langgraph").BaseChannel<Record<string, any>, Record<string, any> | import("@langchain/langgraph").OverwriteValue<Record<string, any>>, unknown>;
    errors: import("@langchain/langgraph").BaseChannel<any[], any[] | import("@langchain/langgraph").OverwriteValue<any[]>, unknown>;
    auditTrail: import("@langchain/langgraph").BaseChannel<string[], string[] | import("@langchain/langgraph").OverwriteValue<string[]>, unknown>;
}>>;
//# sourceMappingURL=jarvis-graph.d.ts.map