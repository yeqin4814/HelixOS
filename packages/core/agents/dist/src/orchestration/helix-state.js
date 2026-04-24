import { Annotation } from "@langchain/langgraph";
/**
 * Common Helix State Definition
 * Ensures all orchestrators share the same baseline observability and communication patterns.
 */
export const HelixBaseState = {
    requestId: Annotation(),
    messages: Annotation({
        reducer: (a, b) => a.concat(b),
        default: () => [],
    }),
    results: Annotation({
        reducer: (a, b) => (Object.assign(Object.assign({}, a), b)),
        default: () => ({}),
    }),
    errors: Annotation({
        reducer: (a, b) => a.concat(b),
        default: () => [],
    }),
    auditTrail: Annotation({
        reducer: (a, b) => a.concat(b),
        default: () => [],
    }),
    finalResponse: Annotation(),
};
//# sourceMappingURL=helix-state.js.map