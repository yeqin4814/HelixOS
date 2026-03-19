import { db } from "../db";
import { logger } from "../agents/voltagent-config";
import { ETLManifest, TransformationStep } from "./manifest-schema";

/**
 * Enterprise High-Throughput Declarative Engine (HTDE)
 * 
 * Replaces the hardcoded imperative PipelineEngine with a generic
 * manifest-driven transformer for OMOP CDM v5.4.
 */
export class DeclarativeEngine {
    
    /**
     * Executes an ETL manifest against the staging database using parallel batching.
     */
    async executeManifest(
        manifest: ETLManifest,
        conceptMap: Map<string, { id: number, domain: string }>,
        personMap: Record<string, number>
    ): Promise<any> {
        logger.info(`[HTDE] Executing manifest "${manifest.manifest_id}" on table ${manifest.source_table}`);

        const batchSize = manifest.options?.batch_size || 5000;
        const sourceRows = await db.query(`SELECT * FROM ${manifest.source_table}`);
        const totalRows = (sourceRows as any[]).length;
        
        const metrics: Record<string, number> = {};
        const allInsertStatements: { sql: string, args: any[] }[] = [];

        // 1. Process each row through the manifest steps
        for (const step of manifest.steps) {
            metrics[step.target_table] = 0;

            for (const row of sourceRows as Record<string, any>[]) {
                // Fuzzy/Mapped Column Lookup
                const personSource = this.extractSource(row, manifest.source_table, 'person_source_value');
                const personId = personMap[personSource];
                if (!personId) continue;

                const sourceCode = this.extractSource(row, manifest.source_table, 'source_value');
                const mapping = conceptMap.get(sourceCode);

                // Only route if domain matches or it's a generic table
                if (mapping && mapping.domain === step.domain_id) {
                    const insert = this.buildInsertStatement(step, row, personId, mapping.id, sourceCode);
                    allInsertStatements.push(insert);
                    metrics[step.target_table]++;
                }
            }
        }

        // 2. High-Throughput Batch Persistence
        if (allInsertStatements.length > 0) {
            logger.info(`[HTDE] Persisting ${allInsertStatements.length} records across ${manifest.steps.length} targets`);
            
            // Sub-batch for memory safety during massive inserts
            for (let i = 0; i < allInsertStatements.length; i += batchSize) {
                const chunk = allInsertStatements.slice(i, i + batchSize);
                await db.batch(chunk);
            }
        }

        return {
            manifest: manifest.manifest_id,
            status: "Success",
            records_processed: totalRows,
            records_generated: allInsertStatements.length,
            table_metrics: metrics
        };
    }

    /**
     * Builds a SQL insert statement dynamically from a Manifest Step.
     */
    private buildInsertStatement(
        step: TransformationStep,
        row: Record<string, any>,
        personId: number,
        targetConceptId: number,
        sourceValue: string
    ) {
        const columns = ['person_id', 'source_lineage_id'];
        const args = [personId, row.internal_id || 0];

        // Map Target Fields
        // e.g., condition_concept_id -> targetConceptId
        // e.g., condition_source_value -> sourceValue
        for (const [targetField, mapping] of Object.entries(step.mappings)) {
            columns.push(targetField);
            
            if (mapping === '$TARGET_CONCEPT_ID') args.push(targetConceptId);
            else if (mapping === '$SOURCE_VALUE') args.push(sourceValue);
            else if (mapping.startsWith('$SOURCE_COL:')) {
                const colName = mapping.split(':')[1];
                args.push(row[colName] || step.fallback_values?.[targetField] || null);
            } else {
                args.push(row[mapping] || null);
            }
        }

        // Add Table-specific Type Concepts
        const typeCol = `${step.target_table.replace('omop_', '')}_type_concept_id`;
        if (!columns.includes(typeCol)) {
            columns.push(typeCol);
            args.push(32020); // Default for clinical/EHR source
        }

        const placeholders = columns.map(() => '?').join(', ');
        return {
            sql: `INSERT INTO ${step.target_table} (${columns.join(', ')}) VALUES (${placeholders})`,
            args
        };
    }

    private extractSource(row: any, tableName: string, purpose: string): any {
        // Fallback fuzzy matching for person/value
        const personKeys = ['patient_id', 'person_id', 'patient_source_value', 'person_source_value'];
        const valueKeys = ['diagnosis_code', 'code', 'ndc', 'source_value', 'concept_code'];
        
        const keys = purpose === 'person_source_value' ? personKeys : valueKeys;
        for (const k of keys) {
            if (row[k] !== undefined) return row[k];
        }
        return null;
    }
}

export const declarativeEngine = new DeclarativeEngine();
