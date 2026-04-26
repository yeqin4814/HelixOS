/**
 * Quality Agent — Sub-Agents
 *
 * Specialized sub-agents for the Quality Agent subsystem:
 * - Watchman: Data observability (freshness, volume, schema)
 * - Auditor: Business rule validation
 * - Investigator: ML-based anomaly detection
 * - Diagnostician: Root cause analysis
 * - Governor: Reporting and stakeholder management
 */
export declare const watchmanAgent: import("..").SemanticSubAgent;
/**
 * Microsoft Agent Framework (RC) Refactored Watchman
 * Transition Version: v0.6.0
 */
export declare const watchmanFrameworkAgent: {
    name: string;
    purpose: string;
    execute: (tableName: string, options?: {
        skipSummary?: boolean;
    }) => Promise<{
        tableName: string;
        checks: {
            freshness?: {
                tableName: string;
                lastUpdated: string;
                hoursSinceUpdate: number;
                isStale: boolean;
                severity: "ok" | "warning" | "critical";
            } | undefined;
            volume?: {
                tableName: string;
                currentRowCount: number;
                expectedRowCount: number;
                deviationPercent: number;
                isAnomaly: boolean;
                trend: "stable" | "increasing" | "decreasing";
            } | undefined;
            schema?: {
                tableName: string;
                hasChanges: boolean;
                addedColumns: string[];
                droppedColumns: string[];
                typeChanges: {
                    column: string;
                    fromType: string;
                    toType: string;
                }[];
                riskLevel: "none" | "low" | "medium" | "high";
            } | undefined;
        };
        status: "failed" | "initializing" | "processing" | "complete";
        errors: string[];
        summary?: string | undefined;
    }>;
};
export declare const auditorAgent: import("..").SemanticSubAgent;
export declare const investigatorAgent: import("..").SemanticSubAgent;
export declare const diagnosticianAgent: import("..").SemanticSubAgent;
export declare const governorAgent: import("..").SemanticSubAgent;
//# sourceMappingURL=sub-agents.d.ts.map