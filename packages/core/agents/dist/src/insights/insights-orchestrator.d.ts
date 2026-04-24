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
        messages: import("@langchain/langgraph").BaseChannel<import("@langchain/core/messages").BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], import("@langchain/core/messages").BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[] | import("@langchain/langgraph").OverwriteValue<import("@langchain/core/messages").BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>, unknown>;
        results: import("@langchain/langgraph").BaseChannel<Record<string, any>, Record<string, any> | import("@langchain/langgraph").OverwriteValue<Record<string, any>>, unknown>;
        errors: import("@langchain/langgraph").BaseChannel<any[], any[] | import("@langchain/langgraph").OverwriteValue<any[]>, unknown>;
        auditTrail: import("@langchain/langgraph").BaseChannel<string[], string[] | import("@langchain/langgraph").OverwriteValue<string[]>, unknown>;
        finalResponse: import("@langchain/langgraph").LastValue<any>;
    }>>;
}
//# sourceMappingURL=insights-orchestrator.d.ts.map