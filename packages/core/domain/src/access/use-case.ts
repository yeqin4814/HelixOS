import { AccessRequestEntity, AccessRequestProps } from "./entity";
import { IAccessRepository, IEvaluatorService } from "./ports";

export interface AccessRequestInput {
    userId?: string;
    assetId: string;
    assetName: string;
    requesterName: string;
    planOfUse: string;
    userRole: string;
}

/**
 * ProcessAccessRequestUseCase
 * 
 * Application Service (Use Case) that orchestrates the data access request flow.
 * It is independent of technical details (HTTP, Database, AI implementation).
 */
export class ProcessAccessRequestUseCase {
    constructor(
        private repository: IAccessRepository,
        private evaluator: IEvaluatorService
    ) {}

    /**
     * Executes the access request process.
     * 1. Create a new request entity.
     * 2. Evaluate the request using the evaluator port.
     * 3. Apply the decision to the entity.
     * 4. Persist the entity.
     * 5. Return the final request state.
     */
    async execute(requestData: AccessRequestInput): Promise<AccessRequestProps> {
        console.log(`[USE CASE] Starting access request process for ${requestData.assetId}...`);

        // 1. Create Entity
        const request = AccessRequestEntity.create({
            assetId: requestData.assetId,
            assetName: requestData.assetName,
            requesterName: requestData.requesterName,
            planOfUse: requestData.planOfUse,
            userRole: requestData.userRole
        });

        // 2. Evaluate Request
        const evaluation = await this.evaluator.evaluate(request);

        // 3. Apply Decision
        request.applyDecision({
            status: evaluation.status,
            reasoning: evaluation.reasoning,
            riskScore: evaluation.riskScore,
            approvedDuration: evaluation.approvedDuration
        });

        // 4. Save to Repository
        await this.repository.save(request);

        console.log(`[USE CASE] Completed access request process. Status: ${request.status}`);

        return request.toJSON();
    }
}
