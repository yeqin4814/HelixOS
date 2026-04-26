import { z } from 'zod';
export declare const unifiedBrain: {
    upsertMemoryNode: (args: {
        id?: string;
        label: string;
        type: string;
        content?: string;
        properties?: Record<string, any>;
        metadata?: Record<string, any>;
    }) => Promise<any>;
    searchMemoryGraph: (args: {
        query: string;
        topK?: number;
    }) => Promise<any>;
    createRelation: (args: {
        sourceId: string;
        targetId: string;
        relation: string;
        weight?: number;
    }) => Promise<any>;
    retrieveWithTraversal: (args: {
        startNodeId: string;
        depth?: number;
    }) => Promise<any>;
    getBrainStats: () => Promise<any>;
};
export declare const upsertMemoryNode: import("@voltagent/core").Tool<z.ZodObject<{
    type: z.ZodEnum<{
        symbol: "symbol";
        file: "file";
        concept: "concept";
        note: "note";
    }>;
    label: z.ZodString;
    content: z.ZodString;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
}, z.core.$strip>, undefined>;
export declare const searchMemoryGraph: import("@voltagent/core").Tool<z.ZodObject<{
    query: z.ZodString;
    topK: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
}, z.core.$strip>, undefined>;
export declare const createRelation: import("@voltagent/core").Tool<z.ZodObject<{
    sourceId: z.ZodString;
    targetId: z.ZodString;
    relation: z.ZodEnum<{
        relates_to: "relates_to";
        depends_on: "depends_on";
        implements: "implements";
        references: "references";
        similar_to: "similar_to";
        contains: "contains";
        contains_turn: "contains_turn";
        performed_by: "performed_by";
    }>;
    weight: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
}, z.core.$strip>, undefined>;
export declare const retrieveWithTraversal: import("@voltagent/core").Tool<z.ZodObject<{
    startNodeId: z.ZodString;
    depth: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
}, z.core.$strip>, undefined>;
export declare const getBrainStats: import("@voltagent/core").Tool<z.ZodObject<{}, z.core.$strip>, undefined>;
export declare const collectFindings: import("@voltagent/core").Tool<z.ZodObject<{
    text: z.ZodString;
    missionId: z.ZodString;
}, z.core.$strip>, undefined>;
//# sourceMappingURL=unified-brain.d.ts.map