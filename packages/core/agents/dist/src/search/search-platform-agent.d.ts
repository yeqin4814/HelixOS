/**
 * Search Agent — Platform Agent
 *
 * Enables asset discovery, semantic search, and cross-catalog federation.
 */
import { z } from 'zod';
export declare const assetSearchTool: import("@voltagent/core").Tool<z.ZodObject<{
    query: z.ZodString;
    assetType: z.ZodOptional<z.ZodEnum<{
        model: "model";
        dataset: "dataset";
        product: "product";
        report: "report";
    }>>;
    domain: z.ZodOptional<z.ZodString>;
    limit: z.ZodDefault<z.ZodNumber>;
}, z.core.$strip>, undefined>;
export declare const searchPlatformAgent: any;
//# sourceMappingURL=search-platform-agent.d.ts.map