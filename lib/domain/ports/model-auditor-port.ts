import { AIModelProps } from "../entities/ai-model";

/**
 * ComplianceAuditResult
 * 
 * Value object returned by the model auditor port.
 */
export interface ComplianceAuditResult {
    modelId: string;
    status: "Compliant" | "Review Needed" | "Non-Compliant";
    score: number;
    reasoning: string;
    violations: Array<{
        policyId: string;
        severity: "Critical" | "Warning" | "Notice";
        message: string;
    }>;
    recommendations: string[];
    timestamp: string;
}

/**
 * TrustReportResult
 *
 * Value object returned by the trust reporting port.
 * This is the canonical domain definition. Agent-layer TrustReport
 * and UI consumers should import from here.
 */
export interface TrustReportResult {
    aggregateScore: number;
    compliantCount: number;
    nonCompliantCount: number;
    activeRisks: number;
    summary: string;
    topComplianceGaps: Array<{ area: string; gap: string }>;
    agentRecommendation: string;
}

/**
 * IModelAuditorPort
 *
 * Hexagonal Port: Interface for model compliance auditing.
 * Can be backed by LLM-based reasoning, rule engines, or mocks.
 */
export interface IModelAuditorPort {
    /** Run a compliance audit against organizational policies. */
    auditCompliance(model: AIModelProps): Promise<ComplianceAuditResult>;

    /** Generate an executive-level trust report across multiple models. */
    generateTrustReport(models: AIModelProps[]): Promise<TrustReportResult>;
}
