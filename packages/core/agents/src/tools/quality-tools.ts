/**
 * Data Quality Tools
 * 
 * Zod-typed tools for the Quality Agent and its sub-agents.
 * Each tool has defined input/output schemas for type safety.
 */

import { z } from 'zod';

// =============================================================================
// Tool Schemas
// =============================================================================

export const FreshnessCheckInputSchema = z.object({
    tableName: z.string().describe('Name of the table to check'),
    expectedIntervalHours: z.number().default(24).describe('Expected data arrival interval in hours'),
    dataSource: z.string().optional().describe('Data source identifier'),
});

export const FreshnessCheckOutputSchema = z.object({
    tableName: z.string(),
    lastUpdated: z.string().datetime(),
    hoursSinceUpdate: z.number(),
    isStale: z.boolean(),
    severity: z.enum(['ok', 'warning', 'critical']),
});

export const VolumeCheckInputSchema = z.object({
    tableName: z.string().describe('Name of the table to check'),
    lookbackDays: z.number().default(7).describe('Days to look back for baseline'),
    thresholdPercent: z.number().default(20).describe('Percentage deviation threshold'),
});

export const VolumeCheckOutputSchema = z.object({
    tableName: z.string(),
    currentRowCount: z.number(),
    expectedRowCount: z.number(),
    deviationPercent: z.number(),
    isAnomaly: z.boolean(),
    trend: z.enum(['increasing', 'stable', 'decreasing']),
});

export const SchemaCheckInputSchema = z.object({
    tableName: z.string().describe('Name of the table to check'),
    includeTypes: z.boolean().default(true).describe('Include column type changes'),
});

export const SchemaCheckOutputSchema = z.object({
    tableName: z.string(),
    hasChanges: z.boolean(),
    addedColumns: z.array(z.string()),
    droppedColumns: z.array(z.string()),
    typeChanges: z.array(z.object({
        column: z.string(),
        fromType: z.string(),
        toType: z.string(),
    })),
    riskLevel: z.enum(['none', 'low', 'medium', 'high']),
});

export const ValidationRuleInputSchema = z.object({
    ruleName: z.string().describe('Name of the validation rule'),
    tableName: z.string().describe('Table to validate'),
    sqlCondition: z.string().describe('SQL WHERE condition for valid rows'),
    sampleSize: z.number().default(1000).describe('Number of rows to sample'),
});

export const ValidationRuleOutputSchema = z.object({
    ruleName: z.string(),
    tableName: z.string(),
    totalRowsChecked: z.number(),
    passingRows: z.number(),
    failingRows: z.number(),
    passRate: z.number(),
    isPassing: z.boolean(),
    sampleViolations: z.array(z.record(z.string(), z.unknown())).optional(),
});

// =============================================================================
// Tool Definitions (for VoltAgent)
// =============================================================================

export const qualityToolDefinitions = [
    {
        name: 'freshness_check',
        description: 'Check if a table has received recent data based on expected arrival patterns',
        parameters: FreshnessCheckInputSchema,
    },
    {
        name: 'volume_check',
        description: 'Detect row count anomalies by comparing against historical baseline',
        parameters: VolumeCheckInputSchema,
    },
    {
        name: 'schema_check',
        description: 'Detect schema drift including added/dropped columns and type changes',
        parameters: SchemaCheckInputSchema,
    },
    {
        name: 'run_validation_rule',
        description: 'Execute a business validation rule and report pass/fail statistics',
        parameters: ValidationRuleInputSchema,
    },
];

// =============================================================================
// Mock Tool Implementations (for demo/testing)
// =============================================================================

export async function executeFreshnessCheck(
    input: z.infer<typeof FreshnessCheckInputSchema>
): Promise<z.infer<typeof FreshnessCheckOutputSchema>> {
    // Mock implementation - replace with actual data warehouse queries
    const hoursSinceUpdate = Math.floor(Math.random() * 48);
    const isStale = hoursSinceUpdate > input.expectedIntervalHours;

    return {
        tableName: input.tableName,
        lastUpdated: new Date(Date.now() - hoursSinceUpdate * 60 * 60 * 1000).toISOString(),
        hoursSinceUpdate,
        isStale,
        severity: !isStale ? 'ok' : hoursSinceUpdate > input.expectedIntervalHours * 2 ? 'critical' : 'warning',
    };
}

export async function executeVolumeCheck(
    input: z.infer<typeof VolumeCheckInputSchema>
): Promise<z.infer<typeof VolumeCheckOutputSchema>> {
    // Mock implementation
    const expectedRowCount = 100000;
    const variation = (Math.random() - 0.5) * 0.4; // -20% to +20%
    const currentRowCount = Math.floor(expectedRowCount * (1 + variation));
    const deviationPercent = Math.abs(variation * 100);

    return {
        tableName: input.tableName,
        currentRowCount,
        expectedRowCount,
        deviationPercent,
        isAnomaly: deviationPercent > input.thresholdPercent,
        trend: variation > 0.05 ? 'increasing' : variation < -0.05 ? 'decreasing' : 'stable',
    };
}

export async function executeSchemaCheck(
    input: z.infer<typeof SchemaCheckInputSchema>
): Promise<z.infer<typeof SchemaCheckOutputSchema>> {
    // Mock implementation - no changes detected
    return {
        tableName: input.tableName,
        hasChanges: false,
        addedColumns: [],
        droppedColumns: [],
        typeChanges: [],
        riskLevel: 'none',
    };
}

export async function executeValidationRule(
    input: z.infer<typeof ValidationRuleInputSchema>
): Promise<z.infer<typeof ValidationRuleOutputSchema>> {
    // Mock implementation
    const totalRows = input.sampleSize;
    const passRate = 0.95 + Math.random() * 0.05; // 95-100%
    const passingRows = Math.floor(totalRows * passRate);

    return {
        ruleName: input.ruleName,
        tableName: input.tableName,
        totalRowsChecked: totalRows,
        passingRows,
        failingRows: totalRows - passingRows,
        passRate: passRate * 100,
        isPassing: passRate >= 0.95,
    };
}
