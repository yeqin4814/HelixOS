import type { ProtocolState, ProtocolNodeResponse, ProtocolAgent } from "../types";
/**
 * Node 3: Generator
 * Responsibility: Synthesize all findings into a structured protocol draft.
 */
export declare function generatorNode(state: ProtocolState, writerAgent: ProtocolAgent): Promise<ProtocolNodeResponse>;
/**
 * Node 4: Critique
 * Responsibility: Audit the draft for structural and regulatory compliance.
 */
export declare function critiqueNode(state: ProtocolState, integrityAgent: ProtocolAgent): Promise<ProtocolNodeResponse>;
//# sourceMappingURL=generator-node.d.ts.map