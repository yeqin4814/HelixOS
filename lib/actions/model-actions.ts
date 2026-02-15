"use server"

import { auditModelCompliance, ComplianceAuditResult } from "@/lib/agents/model-auditor"
import { generateTrustReport, TrustReport } from "@/lib/agents/trust-broker"

/**
 * Server action to trigger a compliance audit for a model
 */
export async function verifyModelComplianceAction(modelMetadata: any): Promise<ComplianceAuditResult> {
    try {
        console.log(`[ACTION] Auditing model: ${modelMetadata.name} (${modelMetadata.id})`)
        const result = await auditModelCompliance(modelMetadata)
        return result
    } catch (error) {
        console.error("Compliance audit failed:", error)
        throw new Error("Failed to verify model compliance.")
    }
}

/**
 * Server action to generate an executive trust report
 */
export async function generateTrustReportAction(models: any[]): Promise<TrustReport> {
    try {
        console.log("[ACTION] Generating executive trust report...")
        const report = await generateTrustReport(models)
        return report
    } catch (error) {
        console.error("Trust report generation failed:", error)
        throw new Error("Failed to generate trust report.")
    }
}
