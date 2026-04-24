/**
 * KPI Agent — Platform Agent
 *
 * Tracks governance metrics, generates reports, and provides insights.
 */
import { z } from 'zod';
export declare const metricsQueryTool: import("@voltagent/core").Tool<z.ZodObject<{
    metricType: z.ZodEnum<{
        quality: "quality";
        policy: "policy";
        access: "access";
        usage: "usage";
    }>;
    dimension: z.ZodOptional<z.ZodString>;
    timeRange: z.ZodDefault<z.ZodEnum<{
        "24h": "24h";
        "7d": "7d";
        "30d": "30d";
        "90d": "90d";
    }>>;
}, z.core.$strip>, undefined>;
export declare const kpiPlatformAgent: any;
//# sourceMappingURL=kpi-platform-agent.d.ts.map