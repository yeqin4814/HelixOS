/**
 * Quality Agent — Tools
 *
 * Tool definitions for the Quality Agent subsystem.
 * Each tool wraps a quality-tools executor with logging.
 */
export declare const freshnessCheckTool: import("ai").Tool<any, {
    tableName: string;
    lastUpdated: string;
    hoursSinceUpdate: number;
    isStale: boolean;
    severity: "ok" | "critical" | "warning";
}>;
export declare const volumeCheckTool: import("ai").Tool<any, {
    tableName: string;
    currentRowCount: number;
    expectedRowCount: number;
    deviationPercent: number;
    isAnomaly: boolean;
    trend: "stable" | "increasing" | "decreasing";
}>;
export declare const schemaCheckTool: import("ai").Tool<any, {
    tableName: string;
    hasChanges: boolean;
    addedColumns: string[];
    droppedColumns: string[];
    typeChanges: {
        column: string;
        fromType: string;
        toType: string;
    }[];
    riskLevel: "high" | "low" | "medium" | "none";
}>;
export declare const validationRuleTool: import("ai").Tool<any, {
    ruleName: string;
    tableName: string;
    totalRowsChecked: number;
    passingRows: number;
    failingRows: number;
    passRate: number;
    isPassing: boolean;
    sampleViolations?: Record<string, unknown>[] | undefined;
}>;
//# sourceMappingURL=tools.d.ts.map