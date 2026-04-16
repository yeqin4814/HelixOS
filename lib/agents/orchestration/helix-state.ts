import { Annotation } from "@langchain/langgraph";
import { BaseMessage } from "@langchain/core/messages";

/**
 * Common Helix State Definition
 * Ensures all orchestrators share the same baseline observability and communication patterns.
 */
export const HelixBaseState = {
    requestId: Annotation<string>(),
    messages: Annotation<BaseMessage[]>({
        reducer: (a, b) => a.concat(b),
        default: () => [],
    }),
    results: Annotation<Record<string, any>>({
        reducer: (a, b) => ({ ...a, ...b }),
        default: () => ({}),
    }),
    errors: Annotation<any[]>({
        reducer: (a, b) => a.concat(b),
        default: () => [],
    }),
    auditTrail: Annotation<string[]>({
        reducer: (a, b) => a.concat(b),
        default: () => [],
    }),
    finalResponse: Annotation<string>(),
};


export interface HelixGraphResponse {
    finalResponse?: string;
    results?: Record<string, any>;
    auditTrail?: string[];
    messages?: BaseMessage[];
}
