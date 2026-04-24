/**
 * Data Quality Tools
 *
 * Zod-typed tools for the Quality Agent and its sub-agents.
 * Each tool has defined input/output schemas for type safety.
 */
import { z } from 'zod';
export declare const FreshnessCheckInputSchema: z.ZodObject<{
    tableName: z.ZodString;
    expectedIntervalHours: z.ZodDefault<z.ZodNumber>;
    dataSource: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const FreshnessCheckOutputSchema: z.ZodObject<{
    tableName: z.ZodString;
    lastUpdated: z.ZodString;
    hoursSinceUpdate: z.ZodNumber;
    isStale: z.ZodBoolean;
    severity: z.ZodEnum<{
        ok: "ok";
        critical: "critical";
        warning: "warning";
    }>;
}, z.core.$strip>;
export declare const VolumeCheckInputSchema: z.ZodObject<{
    tableName: z.ZodString;
    lookbackDays: z.ZodDefault<z.ZodNumber>;
    thresholdPercent: z.ZodDefault<z.ZodNumber>;
}, z.core.$strip>;
export declare const VolumeCheckOutputSchema: z.ZodObject<{
    tableName: z.ZodString;
    currentRowCount: z.ZodNumber;
    expectedRowCount: z.ZodNumber;
    deviationPercent: z.ZodNumber;
    isAnomaly: z.ZodBoolean;
    trend: z.ZodEnum<{
        stable: "stable";
        increasing: "increasing";
        decreasing: "decreasing";
    }>;
}, z.core.$strip>;
export declare const SchemaCheckInputSchema: z.ZodObject<{
    tableName: z.ZodString;
    includeTypes: z.ZodDefault<z.ZodBoolean>;
}, z.core.$strip>;
export declare const SchemaCheckOutputSchema: z.ZodObject<{
    tableName: z.ZodString;
    hasChanges: z.ZodBoolean;
    addedColumns: z.ZodArray<z.ZodString>;
    droppedColumns: z.ZodArray<z.ZodString>;
    typeChanges: z.ZodArray<z.ZodObject<{
        column: z.ZodString;
        fromType: z.ZodString;
        toType: z.ZodString;
    }, z.core.$strip>>;
    riskLevel: z.ZodEnum<{
        high: "high";
        low: "low";
        medium: "medium";
        none: "none";
    }>;
}, z.core.$strip>;
export declare const ValidationRuleInputSchema: z.ZodObject<{
    ruleName: z.ZodString;
    tableName: z.ZodString;
    sqlCondition: z.ZodString;
    sampleSize: z.ZodDefault<z.ZodNumber>;
}, z.core.$strip>;
export declare const ValidationRuleOutputSchema: z.ZodObject<{
    ruleName: z.ZodString;
    tableName: z.ZodString;
    totalRowsChecked: z.ZodNumber;
    passingRows: z.ZodNumber;
    failingRows: z.ZodNumber;
    passRate: z.ZodNumber;
    isPassing: z.ZodBoolean;
    sampleViolations: z.ZodOptional<z.ZodArray<z.ZodRecord<z.ZodString, z.ZodUnknown>>>;
}, z.core.$strip>;
export declare const qualityToolDefinitions: ({
    name: string;
    description: string;
    parameters: z.ZodObject<{
        tableName: z.ZodString;
        expectedIntervalHours: z.ZodDefault<z.ZodNumber>;
        dataSource: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>;
} | {
    name: string;
    description: string;
    parameters: z.ZodObject<{
        tableName: z.ZodString;
        lookbackDays: z.ZodDefault<z.ZodNumber>;
        thresholdPercent: z.ZodDefault<z.ZodNumber>;
    }, z.core.$strip>;
} | {
    name: string;
    description: string;
    parameters: z.ZodObject<{
        tableName: z.ZodString;
        includeTypes: z.ZodDefault<z.ZodBoolean>;
    }, z.core.$strip>;
} | {
    name: string;
    description: string;
    parameters: z.ZodObject<{
        ruleName: z.ZodString;
        tableName: z.ZodString;
        sqlCondition: z.ZodString;
        sampleSize: z.ZodDefault<z.ZodNumber>;
    }, z.core.$strip>;
})[];
export declare function executeFreshnessCheck(input: z.infer<typeof FreshnessCheckInputSchema>): Promise<z.infer<typeof FreshnessCheckOutputSchema>>;
export declare function executeVolumeCheck(input: z.infer<typeof VolumeCheckInputSchema>): Promise<z.infer<typeof VolumeCheckOutputSchema>>;
export declare function executeSchemaCheck(input: z.infer<typeof SchemaCheckInputSchema>): Promise<z.infer<typeof SchemaCheckOutputSchema>>;
export declare function executeValidationRule(input: z.infer<typeof ValidationRuleInputSchema>): Promise<z.infer<typeof ValidationRuleOutputSchema>>;
//# sourceMappingURL=quality-tools.d.ts.map