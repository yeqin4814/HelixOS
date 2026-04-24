/**
 * The Model Auditor Sub-Agent
 *
 * Responsible for verifying AI Model development and usage against
 * organizational governance policies.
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
export declare function auditModelCompliance(modelMetadata: any): Promise<ComplianceAuditResult>;
//# sourceMappingURL=model-auditor.d.ts.map