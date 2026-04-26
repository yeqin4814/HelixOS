import { db } from "../db/index";
import { logger } from "@/packages/core/agents/src/voltagent-config";
import { ETLManifest, TransformationStep } from "./manifest-schema";
import { terminologyBroker } from "./terminology-broker";
import { qualityChecker } from "./QualityChecker";
import { IEngineStage, ETLContext, ETLResult, ColumnProfile } from "./types";
import { DatasetPartitioner } from "./partitioner";

/**
 * ID Service: Responsible for ID stability and sequence management
 */
export class IdService {
    private localCache = new Map<string, number>();

    async getNextId(tableName: string, targetIdColumn: string): Promise<number> {
        // Query current MAX from the target table to ensure continuity
        const res = await db.query(`SELECT MAX(${targetIdColumn}) as maxId FROM ${tableName}`) as Record<string, unknown>[];
        const maxId = Number(res[0]?.maxId) || 0;
        return maxId + 1;
    }

    async resolveStableId(targetTable: string, sourcePk: string | number, sourceTable: string): Promise<{ id: number; exists: boolean }> {
        const cacheKey = `${targetTable}:${sourcePk}`;
        if (this.localCache.has(cacheKey)) {
            return { id: this.localCache.get(cacheKey)!, exists: true };
        }

        // Query the durable registry
        const dbMapping = await db.query(
            `SELECT target_id FROM omop_id_mapping WHERE target_table = ? AND source_id = ?`,
            [targetTable, String(sourcePk)]
        ) as Record<string, unknown>[];

        if (dbMapping.length > 0) {
            const id = Number(dbMapping[0].target_id);
            this.localCache.set(cacheKey, id);
            return { id, exists: true };
        }

        return { id: -1, exists: false };
    }

    async persistMapping(sourceTable: string, sourcePk: string | number, targetTable: string, targetId: number): Promise<{ sql: string; args: (string | number)[] }> {
        const cacheKey = `${targetTable}:${sourcePk}`;
        this.localCache.set(cacheKey, targetId);
        
        return {
            sql: `INSERT OR IGNORE INTO omop_id_mapping (target_table, source_table, source_id, target_id, mapping_type) VALUES (?, ?, ?, ?, ?)`,
            args: [targetTable, sourceTable, String(sourcePk), targetId, targetTable]
        };
    }

    /**
     * Bulk Resolve: Optimized for vectorized execution
     */
    async getBulkLookupSql(targetTable: string, sourceKeyColumn: string): Promise<string> {
        return `
            SELECT m.target_id 
            FROM omop_id_mapping m 
            WHERE m.target_table = '${targetTable}' 
            AND m.source_id = CAST(${sourceKeyColumn} AS TEXT)
        `;
    }
}

/**
 * Mapping Builder: Generates SQL statements based on manifest rules
 */
export class MappingBuilder {
    constructor(private idService: IdService) {}

    async buildInsertStatement(step: TransformationStep, row: Record<string, unknown>, generatedId: number | null, sourceTable: string): Promise<{ sql: string; args: (string | number | boolean | null)[] }> {
        const columns = ['source_lineage_id'];
        const args: (string | number | boolean | null)[] = [(row.internal_id as any) || 0];

        if (generatedId !== null && step.target_id_column) {
            columns.push(step.target_id_column);
            args.push(generatedId);
        }

        for (const [targetField, mapping] of Object.entries(step.mappings)) {
            if (targetField === step.target_id_column) continue;
            columns.push(targetField);
            
            if (typeof mapping === 'string' && mapping.startsWith('$ID_LOOKUP(')) {
                args.push(await this.handleIdLookup(mapping, row));
            } else if (typeof mapping === 'string' && mapping.startsWith('$SOURCE_COL:')) {
                args.push((row[mapping.split(':')[1]] as string | number | boolean | null) ?? step.fallback_values?.[targetField] ?? null);
            } else {
                args.push((row[mapping] as string | number | boolean | null) ?? step.fallback_values?.[targetField] ?? null);
            }
        }

        // Automatic Type Concept ID injecting (OHDSI Standard)
        this.injectStandardTypeConcept(step, columns, args);

        const placeholders = columns.map(() => '?').join(', ');
        return {
            sql: `INSERT INTO ${step.target_table} (${columns.join(', ')}) VALUES (${placeholders})`,
            args
        };
    }

    private async handleIdLookup(mapping: string, row: Record<string, unknown>): Promise<number | null> {
        const parts = mapping.replace('$ID_LOOKUP(', '').replace(')', '').split(', ');
        const targetTbl = parts[0];
        const sourceVal = (row[parts[1]] as string | number) || null;
        if (sourceVal === null) return null;

        const { id } = await this.idService.resolveStableId(targetTbl, sourceVal, "");
        return id === -1 ? null : id;
    }

    private injectStandardTypeConcept(step: TransformationStep, columns: string[], args: (string | number | boolean | null)[]) {
        const realBase = step.target_table.replace('omop_', '').split('_')[0]; 
        const typeCol = `${realBase}_type_concept_id`;
        const isExcluded = ['person', 'location', 'care_site', 'id_mapping'].includes(realBase);
        
        if (!columns.includes(typeCol) && !isExcluded) {
            columns.push(typeCol);
            args.push(32817); // OMOP "EHR" type
        }
    }
}

/**
 * Landing Engine stage
 */
export class LandingEngine implements IEngineStage {
    async execute(manifest: ETLManifest, context: ETLContext): Promise<ETLResult> {
        const landing = manifest.stages?.landing;
        const targetTable = Array.isArray(landing) ? landing[0]?.target_staging_table : landing?.target_staging_table;
        logger.info(`[Landing] Routing raw ingestion to "${targetTable}"`);
        return { status: "Success", table: targetTable };
    }
}

/**
 * Transformation Engine stage
 */
export class TransformationEngine implements IEngineStage {
    private builder: MappingBuilder;

    constructor(private idService: IdService) {
        this.builder = new MappingBuilder(idService);
    }

    async execute(manifest: ETLManifest, context: ETLContext): Promise<ETLResult> {
        const steps = manifest.stages?.transformation?.steps || manifest.steps || [];
        const performanceMode = context.performance_mode || manifest.options?.performance_mode || (steps.length > 5 ? 'vectorized' : 'row_by_row');
        
        logger.info(`[Transform] Executing structural mapping in ${performanceMode} mode (${steps.length} steps)`);
        
        if (performanceMode === 'vectorized') {
            return this.executeParallelVectorized(manifest, context);
        }

        const batchSize = manifest.options?.batch_size || 5000;
        const stableIdMapping = manifest.stages?.transformation?.stable_id_mapping !== false;
        const metrics: Record<string, number> = {};
        const allInsertStatements: { sql: string; args: unknown[] }[] = [];
        const mappingInserts: { sql: string; args: unknown[] }[] = [];
        let totalRows = 0;

        for (const step of steps) {
            const sourceTable = step.source_table || context.source_table || manifest.source_table;
            if (!sourceTable) continue;

            const results = await db.query(`SELECT * FROM ${sourceTable}`) as Record<string, unknown>[];
            totalRows += results.length;
            metrics[step.target_table] = 0;

            for (const row of results as Record<string, unknown>[]) {
                let generatedId: number | null = null;
                let mappingExists = false;

                if (stableIdMapping && step.pk_mapping_source && step.target_table) {
                    const sourcePk = row[step.pk_mapping_source] as string | number;
                    const { id, exists } = await this.idService.resolveStableId(step.target_table, sourcePk, sourceTable);
                    
                    if (exists) {
                        generatedId = id;
                        mappingExists = true;
                    } else if (step.target_id_column) {
                        generatedId = await this.idService.getNextId(step.target_table, step.target_id_column);
                        mappingInserts.push(await this.idService.persistMapping(sourceTable, sourcePk, step.target_table, generatedId));
                    }
                }

                if (step.deduplicate && mappingExists) continue;

                allInsertStatements.push(await this.builder.buildInsertStatement(step, row, generatedId, sourceTable));
                metrics[step.target_table]++;
            }
        }

        // Execute Batch Inserts
        if (allInsertStatements.length > 0) {
            for (let i = 0; i < allInsertStatements.length; i += batchSize) 
                await db.batch(allInsertStatements.slice(i, i + batchSize));
            
            if (mappingInserts.length > 0) {
                for (let i = 0; i < mappingInserts.length; i += batchSize) 
                    await db.batch(mappingInserts.slice(i, i + batchSize));
            }
        }

        return { 
            status: "Success", 
            records_processed: totalRows, 
            records_generated: allInsertStatements.length, 
            table_metrics: metrics,
            performance_mode: 'row_by_row'
        };
    }

    /**
     * Parallel Vectorized Execution: Shards table and processes chunks in parallel
     */
    private async executeParallelVectorized(manifest: ETLManifest, context: ETLContext): Promise<ETLResult> {
        const startTime = Date.now();
        const steps = manifest.stages?.transformation?.steps || manifest.steps || [];
        const metrics: Record<string, number> = {};
        const concurrency = manifest.options?.parallelism || 4;
        const chunkSize = manifest.options?.batch_size || 50000;
        let totalProcessed = 0;

        for (const step of steps) {
            const sourceTable = step.source_table || context.source_table || manifest.source_table;
            if (!sourceTable) continue;

            // 1. Partition the source table
            const partitions = await DatasetPartitioner.partitionTable(sourceTable, step.pk_mapping_source || 'id', chunkSize);
            logger.info(`[Parallel ETL] Sharded "${sourceTable}" into ${partitions.length} chunks for ${step.target_table}`);

            // 2. Prepare target fields
            const targetFields: string[] = [];
            const selectFields: string[] = [];
            
            // We'll need a startId for the whole step to ensure globally unique sequence starting point
            const startIdBase = await this.idService.getNextId(step.target_table, step.target_id_column || 'id');
            
            // 3. Process partitions with limited concurrency
            let stepProcessed = 0;
            const activeWorkers = [];
            
            // Determine field mappings once per step
            const fields: { target: string, source: string, mapping: string }[] = [];
            for (const [targetField, mapping] of Object.entries(step.mappings)) {
                if (targetField === step.target_id_column) continue;
                fields.push({ target: targetField, source: sourceTable, mapping });
            }

            for (let i = 0; i < partitions.length; i++) {
                const partition = partitions[i];
                // Offset ID for this partition based on cumulative record count
                const partitionStartId = startIdBase + (i * chunkSize);

                const worker = (async () => {
                    const tFields: string[] = [];
                    const sFields: string[] = [];

                    if (step.target_id_column && step.pk_mapping_source) {
                        tFields.push(step.target_id_column);
                        sFields.push(`${partitionStartId} + (ROW_NUMBER() OVER ()) - 1`);
                    }

                    for (const f of fields) {
                        tFields.push(f.target);
                        const mapping = f.mapping;
                        if (typeof mapping === 'string' && mapping.startsWith('$ID_LOOKUP(')) {
                            const parts = mapping.replace('$ID_LOOKUP(', '').replace(')', '').split(', ');
                            sFields.push(`(SELECT omop_id FROM omop_id_mapping WHERE source_type = '${parts[0]}' AND source_key = CAST(s.${parts[1]} AS TEXT) LIMIT 1)`);
                        } else if (typeof mapping === 'string' && mapping.startsWith('$SOURCE_COL:')) {
                            sFields.push(`s.${mapping.split(':')[1]}`);
                        } else {
                            sFields.push(`s.${mapping}`);
                        }
                    }

                    // Vectorized Partition Insert
                    const sql = `
                        INSERT INTO ${step.target_table} (${tFields.join(', ')})
                        SELECT ${sFields.join(', ')}
                        FROM ${sourceTable} s
                        WHERE s.${step.pk_mapping_source || 'id'} BETWEEN ${partition.start} AND ${partition.end}
                        ${step.filter_logic ? `AND (${step.filter_logic})` : ''}
                    `;
                    await db.execute(sql);

                    // Mapping Registry Persistence
                    if (step.pk_mapping_source && step.target_id_column) {
                        const mapSql = `
                            INSERT OR IGNORE INTO omop_id_mapping (target_table, source_table, source_id, target_id, mapping_type)
                            SELECT '${step.target_table}', '${sourceTable}', CAST(s.${step.pk_mapping_source} AS TEXT), ${partitionStartId} + (ROW_NUMBER() OVER ()) - 1, '${step.target_table}'
                            FROM ${sourceTable} s
                            WHERE s.${step.pk_mapping_source} BETWEEN ${partition.start} AND ${partition.end}
                            ${step.filter_logic ? `AND (${step.filter_logic})` : ''}
                        `;
                        await db.execute(mapSql);
                    }

                    return partition.count;
                })();

                activeWorkers.push(worker);
                if (activeWorkers.length >= concurrency) {
                    const counts = await Promise.all(activeWorkers);
                    stepProcessed += counts.reduce((a, b) => a + b, 0);
                    activeWorkers.length = 0;
                }
            }

            if (activeWorkers.length > 0) {
                const counts = await Promise.all(activeWorkers);
                stepProcessed += counts.reduce((a, b) => a + b, 0);
            }

            metrics[step.target_table] = stepProcessed;
            totalProcessed += stepProcessed;
        }

        return {
            status: "Success",
            records_processed: totalProcessed,
            records_generated: totalProcessed,
            table_metrics: metrics,
            performance_mode: 'vectorized',
            execution_time_ms: Date.now() - startTime
        };
    }

    /**
     * Set-Based Vectorized Execution: Generates INSERT INTO ... SELECT
     */
    private async executeVectorized(manifest: ETLManifest, context: ETLContext): Promise<ETLResult> {
        const startTime = Date.now();
        const steps = manifest.stages?.transformation?.steps || manifest.steps || [];
        const metrics: Record<string, number> = {};
        let totalProcessed = 0;

        for (const step of steps) {
            const sourceTable = step.source_table || context.source_table || manifest.source_table;
            if (!sourceTable) continue;

            // 1. Calculate next ID start (Sequence)
            const startId = await this.idService.getNextId(step.target_table, step.target_id_column || 'id');
            
            // 2. Build the SELECT columns
            const selectFields: string[] = [];
            const targetFields: string[] = [];

            // Add generated ID if needed
            if (step.target_id_column && step.pk_mapping_source) {
                targetFields.push(step.target_id_column);
                selectFields.push(`${startId} + (ROW_NUMBER() OVER ()) - 1`);
            }

            for (const [targetField, mapping] of Object.entries(step.mappings)) {
                if (targetField === step.target_id_column) continue;
                targetFields.push(targetField);

                if (typeof mapping === 'string' && mapping.startsWith('$ID_LOOKUP(')) {
                    // Extract ID lookup components: $ID_LOOKUP(target_table, source_key_col)
                    const parts = mapping.replace('$ID_LOOKUP(', '').replace(')', '').split(', ');
                    const lookupTbl = parts[0];
                    const lookupCol = parts[1];
                    selectFields.push(`(SELECT omop_id FROM omop_id_mapping WHERE source_type = '${lookupTbl}' AND source_key = CAST(s.${lookupCol} AS TEXT) LIMIT 1)`);
                } else if (typeof mapping === 'string' && mapping.startsWith('$SOURCE_COL:')) {
                    selectFields.push(`s.${mapping.split(':')[1]}`);
                } else {
                    selectFields.push(`s.${mapping}`);
                }
            }

            // 3. Handle ID Map Persistence in SQL
            if (step.pk_mapping_source && step.target_id_column) {
                const mapSql = `
                    INSERT OR IGNORE INTO omop_id_mapping (source_type, source_key, omop_id)
                    SELECT '${step.target_table}', CAST(${step.pk_mapping_source} AS TEXT), ${startId} + (ROW_NUMBER() OVER ()) - 1
                    FROM ${sourceTable}
                    ${step.filter_logic ? `WHERE ${step.filter_logic}` : ''}
                `;
                await db.execute(mapSql);
            }

            // 4. Final Vectorized Insert
            const vectorizedSql = this.generateVectorizedSql(step, sourceTable, targetFields, selectFields);
            await db.execute(vectorizedSql);
            
            // Metrics collection
            const countRes = await db.query(`SELECT COUNT(*) as count FROM ${sourceTable} ${step.filter_logic ? `WHERE ${step.filter_logic}` : ''}`) as Record<string, unknown>[];
            metrics[step.target_table] = Number(countRes[0].count);
            totalProcessed += metrics[step.target_table];
        }

        return {
            status: "Success",
            records_processed: totalProcessed,
            records_generated: totalProcessed,
            table_metrics: metrics,
            performance_mode: 'vectorized',
            execution_time_ms: Date.now() - startTime
        };
    }

    private generateVectorizedSql(step: TransformationStep, sourceTable: string, targetFields: string[], selectFields: string[]): string {
        return `
            INSERT INTO ${step.target_table} (${targetFields.join(', ')})
            SELECT ${selectFields.join(', ')}
            FROM ${sourceTable} s
            ${step.filter_logic ? `WHERE ${step.filter_logic}` : ''}
        `;
    }
}

/**
 * Standardization Engine stage
 */
export class StandardizationEngine implements IEngineStage {
    private tableConfig: Record<string, { concept: string, source: string }> = {
        person: { concept: 'gender', source: 'gender' },
        condition: { concept: 'condition', source: 'condition' },
        drug: { concept: 'drug', source: 'drug' },
        measurement: { concept: 'measurement', source: 'measurement' },
        observation: { concept: 'observation', source: 'observation' },
        procedure: { concept: 'procedure', source: 'procedure' }
    };

    async execute(manifest: ETLManifest, context: ETLContext): Promise<ETLResult> {
        logger.info(`[Standardization] Resolving clinical terminology via OHDSI concept map`);
        const tablesEnriched: string[] = [];
        const transformSteps = manifest.stages?.transformation?.steps || manifest.steps || [];

        for (const step of transformSteps) {
            const config = this.getTableConfig(step.target_table);
            if (!config) continue;

            const standardColumn = `${config.concept}_concept_id`;
            const sourceColumn = `${config.source}_source_value`;

            const results = await db.query(`SELECT DISTINCT ${sourceColumn} FROM ${step.target_table} WHERE ${standardColumn} IS NULL OR ${standardColumn} = 0`) as Record<string, unknown>[];
            const sourceValues = results.map(r => r[sourceColumn] as string).filter(v => !!v);

            if (sourceValues.length > 0) {
                for (const code of sourceValues) {
                    const standardId = await terminologyBroker.resolveConceptId(code, step.domain_id || undefined);
                    if (standardId > 0) {
                        await db.execute(
                            `UPDATE ${step.target_table} SET ${standardColumn} = ? WHERE ${sourceColumn} = ?`,
                            [standardId, code]
                        );
                    }
                }
                tablesEnriched.push(step.target_table);
            }
        }
        return { status: "Success", tables_enriched: tablesEnriched };
    }

    private getTableConfig(tableName: string) {
        const base = tableName.replace('omop_', '').split('_')[0];
        return this.tableConfig[base] || null;
    }
}

/**
 * Profiling Engine: Scans source data to generate "WhiteRabbit" style metadata
 */
export class ProfilingEngine implements IEngineStage {
    async execute(manifest: ETLManifest, context: ETLContext): Promise<ETLResult> {
        const sourceTable = context.source_table || manifest.source_table;
        if (!sourceTable) return { status: "Skipped", message: "No source table" };

        logger.info(`[Profiling] Analyzing source table "${sourceTable}"`);
        const totalRowsRes = await db.query(`SELECT COUNT(*) as count FROM ${sourceTable}`) as Record<string, unknown>[];
        const totalRows = Number(totalRowsRes[0].count);

        if (totalRows === 0) return { status: "Success", profiles: [] };

        const profiles: ColumnProfile[] = [];
        const columns = await db.query(`PRAGMA table_info(${sourceTable})`) as Record<string, unknown>[];
        for (const col of columns) {
            const name = col.name as string;
            const nullCountRes = await db.query(`SELECT COUNT(*) as count FROM ${sourceTable} WHERE ${name} IS NULL`) as Record<string, unknown>[];
            const nullCount = Number(nullCountRes[0].count);
            
            const uniqueCountRes = await db.query(`SELECT COUNT(DISTINCT ${name}) as count FROM ${sourceTable}`) as Record<string, unknown>[];
            const uniqueCount = Number(uniqueCountRes[0].count);

            const topValues = await db.query(`
                SELECT ${name} as value, COUNT(*) as count 
                FROM ${sourceTable} 
                GROUP BY ${name} 
                ORDER BY count DESC 
                LIMIT 5
            `) as Record<string, unknown>[];

            profiles.push({
                columnName: name,
                dataType: col.type as string,
                nullCount,
                nullPercentage: (nullCount / totalRows) * 100,
                uniqueCount,
                topValues: topValues.map(v => ({ value: v.value as string | number | boolean | null, count: Number(v.count) }))
            });
        }

        return { status: "Success", profiles };
    }
}

/**
 * Verification Engine stage: Wraps qualityChecker for consistency with IEngineStage
 */
export class VerificationEngine implements IEngineStage {
    async execute(manifest: ETLManifest, context: ETLContext): Promise<ETLResult> {
        logger.info(`[Verification] Executing automated DQD integrity scan`);
        const tableMetrics = (context.transformation as ETLResult | undefined)?.table_metrics || {};
        const targetTables = Object.keys(tableMetrics);
        // If results from transformation stage are available in context or we derive them
        let rules: Record<string, unknown>[] = [];
        try {
            rules = await qualityChecker.executeDQDRules(targetTables) as any as Record<string, unknown>[] || [];
        } catch (error) {
            const message = error instanceof Error ? error.message : "Unknown error";
            logger.error(`[HTDE] DQD rules execution failed: ${message}`);
            return { status: "Failure", error: message };
        }
        
        if (!Array.isArray(rules)) {
            logger.error(`[HTDE] QualityChecker returned non-array results: ${typeof rules}`);
            rules = [];
        }

        const hasFailures = rules.some((r) => r.status === "FAIL");
        return {
            status: hasFailures ? "Failure" : "Success",
            rules
        };
    }
}

/**
 * Main Declarative Engine Composition (Refactored for SOLID)
 */
export class DeclarativeEngine {
    private stages: Map<string, IEngineStage> = new Map();
    private idService: IdService;

    constructor(customIdService?: IdService) {
        this.idService = customIdService || new IdService();
        this.initDefaultStages();
    }

    private initDefaultStages() {
        this.registerStage('landing', new LandingEngine());
        this.registerStage('profiling', new ProfilingEngine());
        this.registerStage('transformation', new TransformationEngine(this.idService));
        this.registerStage('standardization', new StandardizationEngine());
        this.registerStage('verification', new VerificationEngine());
    }

    /**
     * Registers a new stage in the ETL pipeline (OCP compliance)
     */
    registerStage(name: string, stage: IEngineStage) {
        this.stages.set(name, stage);
        return this;
    }

    /**
     * Executes the configured pipeline stages defined in the manifest
     */
    async execute(manifest: ETLManifest, context: ETLContext = {}): Promise<ETLResult> {
        logger.info(`[HTDE] Starting multi-stage ingestion loop: ${manifest.manifest_id}`);
        const results: Record<string, ETLResult> = {};
        const stageConfigs = manifest.stages || {};
        
        // Define the execution sequence based on standard order
        const executionOrder = ['landing', 'profiling', 'transformation', 'standardization', 'verification'];
        
        for (const stageName of executionOrder) {
            const stageConfigs = (manifest.stages || {}) as Record<string, unknown>;
            const hasExplicitConfig = stageConfigs[stageName];
            const shouldRun = hasExplicitConfig || 
                             (stageName === 'transformation' && manifest.steps) || 
                             (stageName === 'profiling' && context.force_profile) ||
                             (stageName === 'verification' && !!results.transformation);

            if (shouldRun) {
                const stage = this.stages.get(stageName);
                if (stage) {
                    try {
                        const stageResult = await stage.execute(manifest, { ...context, ...results });
                        results[stageName] = stageResult;

                        // Circuit Breaker logic
                        if (manifest.options?.circuit_breaker && stageResult.status === "Failure") {
                            logger.warn(`[HTDE] Circuit breaker triggered by stage: ${stageName}`);
                            break;
                        }
                    } catch (err) {
                        const message = err instanceof Error ? err.message : "Unknown error";
                        logger.error(`[HTDE] Stage "${stageName}" failed critically: ${message}`);
                        results[stageName] = { status: "Failure", error: message };
                        if (manifest.options?.circuit_breaker) break;
                    }
                }
            }
        }

        // 4. Summarize results for backward compatibility and dashboarding
        const totalGenerated = results.transformation?.records_generated || 0;
        const totalMetrics = results.transformation?.table_metrics || {};
        
        // Final status is "Failure" if any stage reported "Failure" OR if any stage threw an error
        const anyFailure = Object.values(results).some((r) => 
            r.status === "Failure" || (Array.isArray(r.rules) && (r.rules as Record<string, unknown>[]).some(rule => rule.status === "FAIL"))
        );

        return {
            status: anyFailure ? "Failure" : "Success",
            records_generated: totalGenerated,
            table_metrics: totalMetrics,
            stages: results // Keep detailed stage results
        };
    }

    async executeManifest(manifest: ETLManifest, conceptMap: Map<string, number>, personMap: Map<string, number>): Promise<ETLResult> {
        const res = await this.execute(manifest, { conceptMap, personMap });
        console.log("[DEBUG] executeManifest returning:", JSON.stringify(res, null, 2));
        return res;
    }
}

export const declarativeEngine = new DeclarativeEngine();
