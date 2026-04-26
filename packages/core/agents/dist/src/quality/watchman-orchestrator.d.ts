/**
 * Watchman Orchestrator — Microsoft Agent Framework Refactor POC
 *
 * This follows the "Graph-based Orchestration" and "Message-Driven"
 * principles of the Microsoft Agent Framework RC.
 */
import { z } from 'zod';
export declare const WatchmanStateSchema: z.ZodObject<{
    tableName: z.ZodString;
    checks: z.ZodObject<{
        freshness: z.ZodOptional<z.ZodObject<{
            tableName: z.ZodString;
            lastUpdated: z.ZodString;
            hoursSinceUpdate: z.ZodNumber;
            isStale: z.ZodBoolean;
            severity: z.ZodEnum<{
                ok: "ok";
                warning: "warning";
                critical: "critical";
            }>;
        }, z.core.$strip>>;
        volume: z.ZodOptional<z.ZodObject<{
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
        }, z.core.$strip>>;
        schema: z.ZodOptional<z.ZodObject<{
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
                none: "none";
                low: "low";
                medium: "medium";
                high: "high";
            }>;
        }, z.core.$strip>>;
    }, z.core.$strip>;
    summary: z.ZodOptional<z.ZodString>;
    status: z.ZodEnum<{
        failed: "failed";
        initializing: "initializing";
        processing: "processing";
        complete: "complete";
    }>;
    errors: z.ZodDefault<z.ZodArray<z.ZodString>>;
}, z.core.$strip>;
export type WatchmanState = z.infer<typeof WatchmanStateSchema>;
/**
 * Adapter to maintain compatibility with existing Agent types
 * while using the new Orchestrator backend.
 */
export declare const watchmanOrchestrator: {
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
//# sourceMappingURL=watchman-orchestrator.d.ts.map