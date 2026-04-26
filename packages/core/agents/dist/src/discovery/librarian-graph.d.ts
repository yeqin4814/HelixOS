import { BaseMessage } from "@langchain/core/messages";
export declare const librarianGraph: import("@langchain/langgraph").CompiledStateGraph<import("@langchain/langgraph").StateType<{
    query: import("@langchain/langgraph").LastValue<string>;
    literature: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    trials: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    assets: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    health_stats: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    drug_details: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    synthesis: import("@langchain/langgraph").LastValue<string>;
    deep_report: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BinaryOperatorAggregate<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
    status: import("@langchain/langgraph").LastValue<string>;
}>, import("@langchain/langgraph").UpdateType<{
    query: import("@langchain/langgraph").LastValue<string>;
    literature: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    trials: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    assets: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    health_stats: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    drug_details: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    synthesis: import("@langchain/langgraph").LastValue<string>;
    deep_report: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BinaryOperatorAggregate<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
    status: import("@langchain/langgraph").LastValue<string>;
}>, "__start__" | "planner" | "pubmed_search" | "trials_search" | "medical_mcp" | "who_stats" | "drug_info" | "ingestion" | "data_room" | "synthesizer" | "gap_analysis", {
    query: import("@langchain/langgraph").LastValue<string>;
    literature: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    trials: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    assets: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    health_stats: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    drug_details: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    synthesis: import("@langchain/langgraph").LastValue<string>;
    deep_report: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BinaryOperatorAggregate<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
    status: import("@langchain/langgraph").LastValue<string>;
}, {
    query: import("@langchain/langgraph").LastValue<string>;
    literature: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    trials: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    assets: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    health_stats: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    drug_details: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    synthesis: import("@langchain/langgraph").LastValue<string>;
    deep_report: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BinaryOperatorAggregate<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
    status: import("@langchain/langgraph").LastValue<string>;
}, import("@langchain/langgraph").StateDefinition>;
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