import { z } from "zod";

/**
 * Enterprise ETL Manifest Schema - Three-Stage Hardening Architecture.
 * Stage 1: Landing (Raw ingestion and Metadata Extraction)
 * Stage 2: Transformation (Structural Mapping and ID Stability)
 * Stage 3: Standardization (Semantic Normalization to OMOP)
 */

export const TransformationStepSchema = z.object({
    target_table: z.string().describe("OMOP table name (e.g., condition_occurrence)"),
    domain_id: z.string().optional().describe("Terminology domain routing (e.g., Condition, Drug)"),
    mappings: z.record(z.string(), z.string()).describe("Target Field -> Source Column / Expression mapping"),
    target_id_column: z.string().optional().describe("Primary key column of the target table"),
    pk_mapping_source: z.string().optional().describe("Source column used to generate the stable target ID"),
    source_table: z.string().optional().describe("Optional: Override the global source table for this step"),
    fallback_values: z.record(z.string(), z.any()).optional().describe("Default values for missing source data"),
    filter_logic: z.string().optional().describe("Optional SQL filter for the source data"),
    deduplicate: z.boolean().default(false).describe("If true, only one row per pk_mapping_source will be created"),
});

export const ETLManifestSchema = z.object({
    version: z.string().default("2.0"),
    manifest_id: z.string(),
    description: z.string().optional(),
    source_table: z.string().optional().describe("Used if manifest only defines one source"),
    
    // Stage Definitions
    stages: z.object({
        landing: z.union([
            z.object({
                target_staging_table: z.string(),
                source_config: z.any().optional(),
                validation_rules: z.array(z.string()).optional(),
            }),
            z.array(z.object({
                target_staging_table: z.string(),
                source_config: z.any().optional(),
                validation_rules: z.array(z.string()).optional(),
            }))
        ]).optional(),
        
        transformation: z.object({
            steps: z.array(TransformationStepSchema),
            stable_id_mapping: z.boolean().default(true),
        }).optional(),
        
        profiling: z.object({
            enabled: z.boolean().default(true),
            sample_size: z.number().optional(),
            calculate_distinct: z.boolean().default(true),
            calculate_nulls: z.boolean().default(true),
        }).optional(),
        
        standardization: z.object({
            terminology_source: z.enum(["OHDSI_CONCEPT", "UMLS", "LOCAL"]).default("OHDSI_CONCEPT"),
            auto_map_concepts: z.boolean().default(true),
            themis_validation: z.boolean().default(true),
        }).optional(),
    }).optional(),
    
    // Legacy support (to be deprecated)
    steps: z.array(TransformationStepSchema).optional(),
    
    options: z.object({
        batch_size: z.number().default(5000),
        parallelism: z.number().default(4),
        skip_duplicates: z.boolean().default(true),
        circuit_breaker: z.boolean().default(true).describe("Stop pipeline if current stage fails"),
        performance_mode: z.enum(['row_by_row', 'vectorized']).optional(),
    }).optional(),
});

export type ETLManifest = z.infer<typeof ETLManifestSchema>;
export type TransformationStep = z.infer<typeof TransformationStepSchema>;
