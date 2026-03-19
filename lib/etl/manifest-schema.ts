import { z } from "zod";

/**
 * Enterprise ETL Manifest Schema
 * Defines the declarative mapping between a staging source and OMOP Target.
 */

export const TransformationStepSchema = z.object({
    target_table: z.string().describe("OMOP table name (e.g., condition_occurrence)"),
    domain_id: z.string().describe("Terminology domain routing (e.g., Condition, Drug)"),
    mappings: z.record(z.string(), z.string()).describe("Target Field -> Source Column / Expression mapping"),
    fallback_values: z.record(z.string(), z.any()).optional().describe("Default values for missing source data"),
    filter_logic: z.string().optional().describe("Optional SQL filter for the source data"),
});

export const ETLManifestSchema = z.object({
    version: z.string().default("1.0"),
    manifest_id: z.string(),
    description: z.string().optional(),
    source_table: z.string(),
    steps: z.array(TransformationStepSchema),
    options: z.object({
        batch_size: z.number().default(5000),
        parallelism: z.number().default(4),
        skip_duplicates: z.boolean().default(true),
    }).optional(),
});

export type ETLManifest = z.infer<typeof ETLManifestSchema>;
export type TransformationStep = z.infer<typeof TransformationStepSchema>;
