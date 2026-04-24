import { AccessRequestEntity, AccessStatus } from "../entities/access-request";
export interface EvaluationResult {
    status: AccessStatus;
    reasoning: string[];
    riskScore: number;
    approvedDuration?: string;
}
/**
 * IEvaluatorService
 *
 * Hexagonal Port: Interface for access evaluation logic (AI or Rule-based).
 */
export interface IEvaluatorService {
    evaluate(request: AccessRequestEntity): Promise<EvaluationResult>;
}
//# sourceMappingURL=evaluator-service.d.ts.map