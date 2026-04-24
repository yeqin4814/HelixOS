import { Annotation } from "@langchain/langgraph";
import { HelixBaseState } from "../orchestration/helix-state";
/**
 * Protocol State Schema (State Management)
 * Expanded for Agentic Workflow refinement and traceability.
 */
export const ProtocolAnnotation = Annotation.Root(Object.assign(Object.assign({}, HelixBaseState), { draft: Annotation(), pico: Annotation(), tasks: Annotation({
        reducer: (a, b) => b !== null && b !== void 0 ? b : a,
        default: () => [],
    }), research_findings: Annotation({
        reducer: (a, b) => a.concat(b || []),
        default: () => [],
    }), draft_content: Annotation(), audit_notes: Annotation({
        reducer: (a, b) => a.concat(b || []),
        default: () => [],
    }), status: Annotation({
        reducer: (a, b) => b !== null && b !== void 0 ? b : a,
        default: () => 'planning',
    }), thread_id: Annotation(), 
    // PRD Expansion Fields
    methodsLog: Annotation({
        reducer: (a, b) => a.concat(b || []),
        default: () => [],
    }), refinementCount: Annotation({
        reducer: (a, b) => b !== null && b !== void 0 ? b : a,
        default: () => 0,
    }), qualityScore: Annotation({
        reducer: (a, b) => b !== null && b !== void 0 ? b : a,
        default: () => 0,
    }), studyType: Annotation({
        reducer: (a, b) => b !== null && b !== void 0 ? b : a,
        default: () => undefined,
    }), methodology: Annotation({
        reducer: (a, b) => b !== null && b !== void 0 ? b : a,
        default: () => undefined,
    }), irbReviewLevel: Annotation({
        reducer: (a, b) => b !== null && b !== void 0 ? b : a,
        default: () => undefined,
    }) }));
//# sourceMappingURL=types.js.map