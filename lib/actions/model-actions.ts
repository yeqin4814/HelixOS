"use server"

import { AgentModelAuditorAdapter } from "@/lib/adapters/repositories/agent-model-auditor-adapter"
import { VerifyModelComplianceUseCase } from "@/lib/use-cases/verify-model-compliance"
import { GenerateTrustReportUseCase } from "@/lib/use-cases/generate-trust-report"
import { safeJsonClone } from "./utils/plain-response"
import type { ComplianceAuditResult } from "@/lib/domain/ports/model-auditor-port"
import type { AIModelProps } from "@/lib/domain/entities/ai-model"

// Re-export domain types for downstream consumers
export type { ComplianceAuditResult } from "@/lib/domain/ports/model-auditor-port"

/**
 * Server action to trigger a compliance audit for a model.
 * Uses Clean Architecture UseCase for orchestration (mirrors access-actions.ts).
 */
export async function verifyModelComplianceAction(modelMetadata: AIModelProps): Promise<ComplianceAuditResult> {
    console.log(`[ACTION] Auditing model: ${modelMetadata.name} (${modelMetadata.id})`)

    const auditor = new AgentModelAuditorAdapter()
    const useCase = new VerifyModelComplianceUseCase(auditor)

    return safeJsonClone(await useCase.execute(modelMetadata))
}

/**
 * Server action to generate an executive trust report.
 * Uses Clean Architecture UseCase for orchestration.
 */
export async function generateTrustReportAction(models: AIModelProps[]) {
    console.log("[ACTION] Generating executive trust report...")

    const auditor = new AgentModelAuditorAdapter()
    const useCase = new GenerateTrustReportUseCase(auditor)

    return safeJsonClone(await useCase.execute(models))
}
