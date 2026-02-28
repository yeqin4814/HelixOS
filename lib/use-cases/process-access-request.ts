import { IAccessRepository } from "../domain/ports/access-repository"
import { IEvaluatorService } from "../domain/ports/evaluator-service"
import { AccessRequestEntity } from "../domain/entities/access-request"

/**
 * ProcessAccessRequestUseCase
 * 
 * Orchestrates the creation and evaluation of an access request.
 * Follows the Hexagonal Architecture pattern by using Ports.
 */
export class ProcessAccessRequestUseCase {
    constructor(
        private repository: IAccessRepository,
        private evaluator: IEvaluatorService
    ) { }

    async execute(params: {
        assetId: string;
        assetName: string;
        requesterName: string;
        planOfUse: string;
        userRole: string;
    }): Promise<any> {
        // 1. Create Domain Entity
        const request = AccessRequestEntity.create(params);

        try {
            // 2. Persist Initial "PENDING" State (Infrastructure via Port)
            await this.repository.save(request);

            // 3. AI Evaluation (Infrastructure via Port)
            try {
                const decision = await this.evaluator.evaluate(request);

                // 4. Update Entity with Decision
                request.applyDecision(decision);

            } catch (evalError) {
                console.error("[USE CASE] Evaluation failed, escalating:", evalError);
                request.applyDecision({
                    status: "ESCALATED",
                    reasoning: [
                        "Manual Review Required: Policy evaluation engine encountered an error.",
                        `Technical Details: ${evalError instanceof Error ? evalError.message : "Unknown error"}`
                    ],
                    riskScore: 99,
                    approvedDuration: "0 days"
                });
            }

            // 5. Update Status in Repository
            await this.repository.update(request);

            return request.toJSON();

        } catch (error) {
            console.error("[USE CASE] Critical failure:", error);
            // Fallback for when even the initial save or final update fails
            request.applyDecision({
                status: "ESCALATED",
                reasoning: [
                    "Automatic Escalation: A critical system error occurred.",
                    `Details: ${error instanceof Error ? error.message : "Unknown error"}`
                ],
                riskScore: 99
            });
            return request.toJSON();
        }
    }
}
