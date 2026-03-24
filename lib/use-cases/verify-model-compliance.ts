import { IModelAuditorPort, ComplianceAuditResult } from "../domain/ports/model-auditor-port";
import { AIModelEntity, AIModelProps } from "../domain/entities/ai-model";

/**
 * VerifyModelComplianceUseCase
 *
 * Orchestrates the compliance verification of an AI model.
 * Applies domain business rules (drift check, production readiness)
 * before delegating to the auditor port for policy evaluation.
 */
export class VerifyModelComplianceUseCase {
    constructor(private auditor: IModelAuditorPort) {}

    async execute(modelProps: AIModelProps): Promise<ComplianceAuditResult> {
        // 1. Hydrate domain entity for business rule checks
        const entity = AIModelEntity.fromProps(modelProps);

        // 2. Pre-audit domain validation
        if (entity.isDrifting() && entity.status === "Production") {
            console.warn(
                `[USE CASE] Model ${entity.name} (${entity.id}) is drifting at ${entity.driftScore}% — flagging for priority review.`
            );
        }

        // 3. Delegate to port (LLM auditor, rule engine, etc.)
        const result = await this.auditor.auditCompliance(modelProps);

        // 4. Apply entity-level state update based on result
        entity.updateComplianceStatus(result.status);

        return result;
    }
}
