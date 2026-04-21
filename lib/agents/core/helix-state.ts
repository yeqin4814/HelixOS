import { Annotation } from "@langchain/langgraph";
import { type ModelMessage as CoreMessage } from "ai";

/**
 * HelixBaseState — Standard fields shared across all Blackwell orchestrators.
 * Provides the baseline state schema for LangGraph agentic workflows.
 */
export const HelixBaseState = {
    /**
     * Chat history for the current session.
     */
    messages: Annotation<CoreMessage[]>({
        reducer: (a, b) => a.concat(b || []),
        default: () => [],
    }),

    /**
     * Execution trace for the current request.
     */
    trace: Annotation<any[]>({
        reducer: (a, b) => a.concat(b || []),
        default: () => [],
    }),
};
