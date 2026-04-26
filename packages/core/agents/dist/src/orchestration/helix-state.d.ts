import { BaseMessage } from "@langchain/core/messages";
/**
 * Common Helix State Definition
 * Ensures all orchestrators share the same baseline observability and communication patterns.
 */
export declare const HelixBaseState: {
    requestId: import("@langchain/langgraph").LastValue<string>;
    messages: import("@langchain/langgraph").BinaryOperatorAggregate<BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[], BaseMessage<import("@langchain/core/messages").MessageStructure<import("@langchain/core/messages").MessageToolSet>, import("@langchain/core/messages").MessageType>[]>;
    results: import("@langchain/langgraph").BinaryOperatorAggregate<Record<string, any>, Record<string, any>>;
    errors: import("@langchain/langgraph").BinaryOperatorAggregate<any[], any[]>;
    auditTrail: import("@langchain/langgraph").BinaryOperatorAggregate<string[], string[]>;
    finalResponse: import("@langchain/langgraph").LastValue<any>;
};
export interface HelixGraphResponse {
    finalResponse?: string;
    results?: Record<string, any>;
    auditTrail?: string[];
    messages?: BaseMessage[];
}
//# sourceMappingURL=helix-state.d.ts.map