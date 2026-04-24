import type { ProtocolState, ProtocolNodeResponse, ProtocolAgent } from "../types";
/**
 * Node 5: Validator
 * Responsibility: Enforce regulatory standards (FDA/EMA) and internal template compliance.
 * Provides a quality score and decides if refinement is needed.
 */
export declare function validatorNode(state: ProtocolState, regulatoryAgent: ProtocolAgent): Promise<ProtocolNodeResponse>;
//# sourceMappingURL=validator-node.d.ts.map