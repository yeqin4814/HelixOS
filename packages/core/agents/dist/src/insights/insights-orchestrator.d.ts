export declare const insightsPlatformOrchestrator: any;
/**
 * InsightsOrchestrator Class Wrapper (Legacy/Direct API)
 */
export declare class InsightsOrchestrator {
    private request;
    constructor(request: string);
    run(): Promise<import("@langchain/langgraph").StateType<{
        intent: import("@langchain/langgraph").LastValue<"unknown" | "concierge" | "simulator" | "artist" | "storyteller">;
        requestId: import("@langchain/langgraph").LastValue<string>;
        messages: import("@langchain/langgraph").BinaryOperatorAggregate<import("@langchain/core/messages").BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], import("@langchain/core/messages").BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
        results: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
        errors: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
        auditTrail: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
        finalResponse: import("@langchain/langgraph").LastValue<any>;
    }>>;
}
//# sourceMappingURL=insights-orchestrator.d.ts.map