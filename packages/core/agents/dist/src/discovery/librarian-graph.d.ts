import { BaseMessage, AIMessage } from "@langchain/core/messages";
export declare const librarianGraph: import("@langchain/langgraph").CompiledStateGraph<{
    query: string;
    literature: any[];
    trials: any[];
    health_stats: any[];
    drug_details: any[];
    synthesis: string;
    deep_report: string;
    messages: BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[];
    status: string;
}, {
    query?: string | undefined;
    literature?: any[] | import("@langchain/langgraph").OverwriteValue<any[]> | undefined;
    trials?: any[] | import("@langchain/langgraph").OverwriteValue<any[]> | undefined;
    health_stats?: any[] | import("@langchain/langgraph").OverwriteValue<any[]> | undefined;
    drug_details?: any[] | import("@langchain/langgraph").OverwriteValue<any[]> | undefined;
    synthesis?: string | undefined;
    deep_report?: string | undefined;
    messages?: BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[] | import("@langchain/langgraph").OverwriteValue<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]> | undefined;
    status?: string | undefined;
}, "__start__" | "planner" | "pubmed_search" | "trials_search" | "medical_mcp" | "who_stats" | "drug_info" | "synthesizer" | "gap_analysis", {
    query: import("@langchain/langgraph").LastValue<string>;
    literature: import("@langchain/langgraph").BaseChannel<any[], any[] | import("@langchain/langgraph").OverwriteValue<any[]>, unknown>;
    trials: import("@langchain/langgraph").BaseChannel<any[], any[] | import("@langchain/langgraph").OverwriteValue<any[]>, unknown>;
    health_stats: import("@langchain/langgraph").BaseChannel<any[], any[] | import("@langchain/langgraph").OverwriteValue<any[]>, unknown>;
    drug_details: import("@langchain/langgraph").BaseChannel<any[], any[] | import("@langchain/langgraph").OverwriteValue<any[]>, unknown>;
    synthesis: import("@langchain/langgraph").LastValue<string>;
    deep_report: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BaseChannel<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[] | import("@langchain/langgraph").OverwriteValue<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>, unknown>;
    status: import("@langchain/langgraph").LastValue<string>;
}, {
    query: import("@langchain/langgraph").LastValue<string>;
    literature: import("@langchain/langgraph").BaseChannel<any[], any[] | import("@langchain/langgraph").OverwriteValue<any[]>, unknown>;
    trials: import("@langchain/langgraph").BaseChannel<any[], any[] | import("@langchain/langgraph").OverwriteValue<any[]>, unknown>;
    health_stats: import("@langchain/langgraph").BaseChannel<any[], any[] | import("@langchain/langgraph").OverwriteValue<any[]>, unknown>;
    drug_details: import("@langchain/langgraph").BaseChannel<any[], any[] | import("@langchain/langgraph").OverwriteValue<any[]>, unknown>;
    synthesis: import("@langchain/langgraph").LastValue<string>;
    deep_report: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BaseChannel<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[] | import("@langchain/langgraph").OverwriteValue<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>, unknown>;
    status: import("@langchain/langgraph").LastValue<string>;
}, import("@langchain/langgraph").StateDefinition, {
    planner: {
        status: string;
        messages: AIMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>>[];
    };
    pubmed_search: {
        literature: any;
        messages: AIMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>>[];
    };
    trials_search: {
        trials: any;
        messages: AIMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>>[];
    };
    medical_mcp: {
        deep_report: string;
        messages: AIMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>>[];
    } | {
        messages: AIMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>>[];
        deep_report?: undefined;
    };
    who_stats: {
        health_stats: unknown[];
        messages: AIMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>>[];
    } | {
        messages: AIMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>>[];
        health_stats?: undefined;
    };
    drug_info: {
        drug_details: unknown[];
        messages: AIMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>>[];
    } | {
        messages: AIMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>>[];
        drug_details?: undefined;
    };
    synthesizer: {
        synthesis: string;
        messages: AIMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>>[];
    };
    gap_analysis: {
        status: string;
        query?: undefined;
        messages?: undefined;
    } | {
        status: string;
        query: string;
        messages: AIMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>>[];
    };
}, unknown, unknown>;
/**
 * Integration helper for SemanticSubAgent pattern
 */
/**
 * Integration helper for SemanticSubAgent pattern
 * HARDENING: Supports thread_id for state persistence.
 */
export declare function runLibrarianGraph(query: string, threadId?: string): Promise<{
    text: string;
    state: {
        literatureCount: number;
        trialsCount: number;
        hasDeepReport: boolean;
    };
}>;
//# sourceMappingURL=librarian-graph.d.ts.map