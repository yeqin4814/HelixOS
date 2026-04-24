import { IEvaluatorService, EvaluationResult } from "@/lib/domain/ports/evaluator-service";
import { AccessRequestEntity } from "@/lib/domain/entities/access-request";
export interface AccessRequest {
    userId?: string;
    assetId: string;
    assetName: string;
    requesterName: string;
    planOfUse: string;
    userRole: string;
}
export interface AccessDecision {
    status: "APPROVED" | "REJECTED" | "ESCALATED";
    reasoning: string[];
    riskScore: number;
    approvedDuration?: string;
}
/**
 * AccessAgentAdapter
 *
 * Implements the IEvaluatorService Port.
 * Wraps the AI logic for data access evaluation.
 */
export declare class AccessAgentAdapter implements IEvaluatorService {
    evaluate(request: AccessRequestEntity): Promise<EvaluationResult>;
}
export declare function evaluateAccessRequest(request: AccessRequest): Promise<AccessDecision>;
//# sourceMappingURL=access-agent.d.ts.map