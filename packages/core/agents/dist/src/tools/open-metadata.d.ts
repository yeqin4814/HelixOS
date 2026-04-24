import { z } from 'zod';
export declare const searchMetadata: import("@voltagent/core").Tool<z.ZodObject<{
    query: z.ZodString;
    index: z.ZodDefault<z.ZodEnum<{
        table_search_index: "table_search_index";
        topic_search_index: "topic_search_index";
        dashboard_search_index: "dashboard_search_index";
        pipeline_search_index: "pipeline_search_index";
        mlmodel_search_index: "mlmodel_search_index";
    }>>;
    from: z.ZodDefault<z.ZodNumber>;
    size: z.ZodDefault<z.ZodNumber>;
}, z.core.$strip>, undefined>;
export declare const searchMarketplaceAssets: import("@voltagent/core").Tool<z.ZodObject<{
    query: z.ZodString;
    domain: z.ZodOptional<z.ZodString>;
}, z.core.$strip>, undefined>;
export declare const getAssetDetails: import("@voltagent/core").Tool<z.ZodObject<{
    fqn: z.ZodString;
    type: z.ZodDefault<z.ZodEnum<{
        table: "table";
        topic: "topic";
        dashboard: "dashboard";
        pipeline: "pipeline";
        mlmodel: "mlmodel";
    }>>;
}, z.core.$strip>, undefined>;
export declare const getAssetLineage: import("@voltagent/core").Tool<z.ZodObject<{
    id: z.ZodString;
    type: z.ZodString;
}, z.core.$strip>, undefined>;
export declare const checkFeasibility: import("@voltagent/core").Tool<z.ZodObject<{
    pico: z.ZodObject<{
        population: z.ZodOptional<z.ZodString>;
        intervention: z.ZodOptional<z.ZodString>;
        comparator: z.ZodOptional<z.ZodString>;
        outcome: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>;
    assetId: z.ZodString;
}, z.core.$strip>, undefined>;
//# sourceMappingURL=open-metadata.d.ts.map