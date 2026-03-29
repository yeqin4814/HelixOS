import { db } from "../db/index.js";
import { logger } from "../agents/voltagent-config.js";
import { ETLManifest, TransformationStep } from "./manifest-schema.js";
import { terminologyBroker } from "./terminology-broker.js";
import { qualityChecker } from "./quality-checker.js";

export class DeclarativeEngine {
    /**
     * Entry point for staged execution
     */
    async execute(manifest: ETLManifest, context: any = {}): Promise<any> {
        logger.info(`[HTDE] Executing manifest "${manifest.manifest_id}" (v${manifest.version})`);
        const results: Record<string, any> = {};

        // 1. Landing Stage
        if (manifest.stages?.landing) {
            results.landing = await this.executeLandingStage(manifest, context);
            if (manifest.options?.circuit_breaker && results.landing.status === "Failed") return results;
        }

        // 2. Transformation Stage
        if (manifest.stages?.transformation || manifest.steps) {
            const steps = manifest.stages?.transformation?.steps || manifest.steps || [];
            results.transformation = await this.executeTransformationStage(manifest, steps, context);
            if (manifest.options?.circuit_breaker && results.transformation.status === "Failed") return results;
        }

        // 3. Standardization Stage
        if (manifest.stages?.standardization) {
            results.standardization = await this.executeStandardizationStage(manifest, context);
        }

        // 4. Validation (DQD)
        const transformSteps = manifest.stages?.transformation?.steps || manifest.steps || [];
        const targetTables = transformSteps.map((s: any) => s.target_table);
        const uniqueTables = Array.from(new Set(targetTables)) as string[];
        results.validation = await qualityChecker.executeDQDRules(uniqueTables);

        return results;
    }

    async executeLandingStage(manifest: ETLManifest, context: any): Promise<any> {
        const landing = manifest.stages?.landing;
        const targetTable = Array.isArray(landing) ? landing[0]?.target_staging_table : landing?.target_staging_table;
        logger.info(`[HTDE] Stage: Landing -> ${targetTable}`);
        return { status: "Success", table: targetTable };
    }

    async executeTransformationStage(manifest: ETLManifest, steps: TransformationStep[], context: any): Promise<any> {
        logger.info(`[HTDE] Stage: Transformation (Stable IDs enabled)`);
        const batchSize = manifest.options?.batch_size || 5000;
        const stableIdMapping = manifest.stages?.transformation?.stable_id_mapping !== false;

        const metrics: Record<string, number> = {};
        const allInsertStatements: any[] = [];
        const mappingInserts: any[] = [];
        const idCache = new Map<string, number>();

        const nextIdMap: Record<string, number> = {};
        let totalRows = 0;

        for (const step of steps) {
            const sourceTable = step.source_table || context.source_table || manifest.source_table;
            if (!sourceTable) {
                logger.warn(`[HTDE] Skipping step ${step.target_table}: No source_table identified.`);
                continue;
            }

            const results = await db.query(`SELECT * FROM ${sourceTable}`);
            totalRows += results.length;
            metrics[step.target_table] = 0;

            if (!nextIdMap[step.target_table]) {
                const res = await db.query(`SELECT MAX(${step.target_id_column}) as maxId FROM ${step.target_table}`) as any[];
                nextIdMap[step.target_table] = (Number(res[0].maxId) || 0) + 1;
            }

            for (const row of results as any[]) {
                let generatedId: number | null = null;
                let mappingExists = false;

                if (stableIdMapping && step.pk_mapping_source && step.target_table) {
                    const sourcePk = row[step.pk_mapping_source];
                    const cacheKey = `${step.target_table}:${sourcePk}`;

                    if (idCache.has(cacheKey)) {
                        generatedId = idCache.get(cacheKey)!;
                        mappingExists = true;
                    } else {
                        // Global lookup to check if this entity already exists across any source table
                        const dbMapping = await db.query(
                            `SELECT target_id FROM omop_id_mapping WHERE target_table = ? AND source_id = ?`,
                            [step.target_table, String(sourcePk)]
                        ) as any[];

                        if (dbMapping.length > 0) {
                            generatedId = Number(dbMapping[0].target_id);
                            idCache.set(cacheKey, generatedId);
                            mappingExists = true;
                        } else {
                            generatedId = nextIdMap[step.target_table]++;
                            idCache.set(cacheKey, generatedId);
                            // Only add to mappingInserts if it's NEW
                            mappingInserts.push({
                                sql: `INSERT INTO omop_id_mapping (source_table, source_id, target_table, target_id, mapping_type) VALUES (?, ?, ?, ?, ?)`,
                                args: [sourceTable, String(sourcePk), step.target_table, generatedId, 'PRIMARY_KEY']
                            });
                        }
                    }
                }

                // If step is marked for deduplication and record already exists (in this or previous batch), skip target insertion
                if (step.deduplicate && mappingExists) {
                    continue;
                }

                // ALWAYS add to target table insertion list if not deduplicated/skipped
                allInsertStatements.push(await this.buildInsertStatement(step, row, generatedId, idCache, sourceTable));
                metrics[step.target_table]++;
            }
        }

        // Batch persist
        if (allInsertStatements.length > 0) {
            for (let i = 0; i < allInsertStatements.length; i += batchSize) 
                await db.batch(allInsertStatements.slice(i, i + batchSize));
            
            if (mappingInserts.length > 0) {
                for (let i = 0; i < mappingInserts.length; i += batchSize) 
                    await db.batch(mappingInserts.slice(i, i + batchSize));
            }
        }

        return { status: "Success", records_processed: totalRows, records_generated: allInsertStatements.length, table_metrics: metrics };
    }

    async executeStandardizationStage(manifest: ETLManifest, context: any): Promise<any> {
        logger.info(`[HTDE] Stage: Standardization (Terminology Normalization)`);
        const tablesEnriched: string[] = [];

        // Identify tables that need standardization from the manifest
        const transformSteps = manifest.stages?.transformation?.steps || manifest.steps || [];
        for (const step of transformSteps) {
            const standardColumn = this.getStandardConceptColumn(step.target_table);
            const sourceColumn = this.getSourceValueColumn(step.target_table);
            
            if (standardColumn && sourceColumn) {
                // Fetch unique source values that need mapping
                const results = await db.query(`SELECT DISTINCT ${sourceColumn} FROM ${step.target_table} WHERE ${standardColumn} IS NULL OR ${standardColumn} = 0`);
                const sourceValues = (results as any[]).map(r => r[sourceColumn]).filter(v => !!v);

                if (sourceValues.length > 0) {
                    for (const code of sourceValues) {
                        const standardId = await terminologyBroker.resolveConceptId(code, step.domain_id);
                        if (standardId > 0) {
                            await db.execute(
                                `UPDATE ${step.target_table} SET ${standardColumn} = ? WHERE ${sourceColumn} = ? AND (${standardColumn} IS NULL OR ${standardColumn} = 0)`,
                                [standardId, code]
                            );
                        }
                    }
                    tablesEnriched.push(step.target_table);
                }
            }
        }

        return { status: "Success", tables_enriched: tablesEnriched };
    }

    private getStandardConceptColumn(tableName: string): string | null {
        const base = tableName.split('_synthea')[0].split('_staging')[0];
        if (base === 'omop_person') return 'gender_concept_id';
        if (base === 'omop_condition_occurrence') return 'condition_concept_id';
        if (base === 'omop_drug_exposure') return 'drug_concept_id';
        if (base === 'omop_measurement') return 'measurement_concept_id';
        if (base === 'omop_observation') return 'observation_concept_id';
        if (base === 'omop_procedure_occurrence') return 'procedure_concept_id';
        return null;
    }

    private getSourceValueColumn(tableName: string): string | null {
        const base = tableName.split('_synthea')[0].split('_staging')[0];
        if (base === 'omop_person') return 'gender_source_value';
        if (base === 'omop_condition_occurrence') return 'condition_source_value';
        if (base === 'omop_drug_exposure') return 'drug_source_value';
        if (base === 'omop_measurement') return 'measurement_source_value';
        if (base === 'omop_observation') return 'observation_source_value';
        if (base === 'omop_procedure_occurrence') return 'procedure_source_value';
        return null;
    }

    private async buildInsertStatement(step: TransformationStep, row: any, generatedId: number | null, idCache: Map<string, number>, sourceTable: string) {
        const columns = ['source_lineage_id'];
        const args: any[] = [row.internal_id || 0];

        if (generatedId !== null && step.target_id_column) {
            columns.push(step.target_id_column);
            args.push(generatedId);
        }

        for (const [targetField, mapping] of Object.entries(step.mappings)) {
            // Avoid duplicate ID injection if it's already handled
            if (targetField === step.target_id_column) continue;
            
            columns.push(targetField);
            
            if (typeof mapping === 'string' && mapping.startsWith('$ID_LOOKUP(')) {
                const parts = mapping.replace('$ID_LOOKUP(', '').replace(')', '').split(', ');
                const targetTbl = parts[0];
                const sourceVal = row[parts[1]] || null;
                const lookupKey = `${targetTbl}:${sourceVal}`;
                
                let id = idCache.get(lookupKey) || null;
                if (id === null && sourceVal !== null) {
                    // DB Fallback lookup
                    const res = await db.query(
                        `SELECT target_id FROM omop_id_mapping WHERE target_table = ? AND source_id = ?`,
                        [targetTbl, String(sourceVal)]
                    ) as any[];
                    if (res.length > 0) {
                        id = Number(res[0].target_id);
                        idCache.set(lookupKey, id);
                    }
                }
                args.push(id);
            } else if (typeof mapping === 'string' && mapping.startsWith('$TARGET_CONCEPT_ID')) {
                args.push(0);
            } else if (typeof mapping === 'string' && mapping.startsWith('$SOURCE_COL:')) {
                args.push(row[mapping.split(':')[1]] ?? step.fallback_values?.[targetField] ?? null);
            } else {
                args.push(row[mapping] ?? step.fallback_values?.[targetField] ?? null);
            }
        }

        // Automatic Type Concept ID handling
        let baseTbl = step.target_table.replace('omop_', '');
        // Strip suffixes like _synthea or _staging if present
        const realBase = baseTbl.split('_')[0]; 
        
        const typeCol = `${realBase}_type_concept_id`;
        const isExcluded = ['person', 'location', 'care_site', 'id_mapping'].includes(realBase);
        
        if (!columns.includes(typeCol) && !isExcluded) {
            columns.push(typeCol);
            args.push(32817); // OMOP "EHR" type
        }

        const placeholders = columns.map(() => '?').join(', ');
        return {
            sql: `INSERT INTO ${step.target_table} (${columns.join(', ')}) VALUES (${placeholders})`,
            args
        };
    }

    /** Legacy Compatibility */
    async executeManifest(manifest: ETLManifest, conceptMap: any, personMap: any): Promise<any> {
        return this.execute(manifest, { conceptMap, personMap });
    }
}

export const declarativeEngine = new DeclarativeEngine();
