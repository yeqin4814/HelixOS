import { z } from 'zod';
/**
 * Tool: extractTables
 * Simulates the AI extraction of tables from a document context.
 */
export declare const extractTables: import("@voltagent/core").Tool<z.ZodObject<{
    source: z.ZodString;
    context: z.ZodOptional<z.ZodString>;
}, z.core.$strip>, undefined>;
/**
 * Tool: pushToDataRoom
 * Pushes a validated asset to the centralized Data Room.
 */
export declare const pushToDataRoom: import("@voltagent/core").Tool<z.ZodObject<{
    asset: z.ZodAny;
    metadata: z.ZodOptional<z.ZodObject<{
        indication: z.ZodOptional<z.ZodString>;
        drug: z.ZodOptional<z.ZodString>;
        phase: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>;
}, z.core.$strip>, undefined>;
/**
 * Tool: syncDataRoom
 * Lists or synchronizes assets from the Data Room.
 */
export declare const syncDataRoom: import("@voltagent/core").Tool<z.ZodObject<{
    query: z.ZodOptional<z.ZodString>;
    type: z.ZodOptional<z.ZodEnum<{
        Table: "Table";
        Figure: "Figure";
        RawData: "RawData";
    }>>;
}, z.core.$strip>, undefined>;
/**
 * Tool: resolveVersionConflict
 * Handles archival of old assets and promotion of new ones.
 */
export declare const resolveVersionConflict: import("@voltagent/core").Tool<z.ZodObject<{
    duplicateUids: z.ZodArray<z.ZodString>;
    promoteUid: z.ZodString;
}, z.core.$strip>, undefined>;
//# sourceMappingURL=librarian-tools.d.ts.map