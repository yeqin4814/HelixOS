import { db } from "../db/index";
import { logger } from "../agents/voltagent-config";
import { ETLManifest, TransformationStep } from "./manifest-schema";
import { terminologyBroker } from "./terminology-broker";
import { qualityChecker } from "./quality-checker";
import { IEngineStage, ETLContext, ETLResult, ColumnProfile } from "./types";

/**
 * ID Service: Responsible for ID stability and sequence management
 */
export class IdService {
    private idCache = new Map<string, number>();
    private nextIdMap = new Map<string, number>();

    async getNextId(tableName: string, targetIdColumn: string): Promise<number> {
        if (!this.nextIdMap.has(tableName)) {
            const res = await db.query(`SELECT MAX(${targetIdColumn}) as maxId FROM ${tableName}`) as any[];
            const startId = (Number(res[0].maxId) || 0) + 1;
            this.nextIdMap.set(tableName, startId);
        }
        const nextId = this.nextIdMap.get(tableName)!;
        this.nextIdMap.set(tableName, nextId + 1);
        return nextId;
    }

    async resolveStableId(targetTable: string, sourcePk: any, sourceTable: string): Promise<{ id: number; exists: boolean }> {
        const cacheKey = `${targetTable}:${sourcePk}`;
        if (this.idCache.has(cacheKey)) {
            return { id: this.idCache.get(cacheKey)!, exists: true };
        }

        const dbMapping = await db.query(
            `SELECT target_id FROM omop_id_mapping WHERE target_table = ? AND source_id = ?`,
            [targetTable, String(sourcePk)]
        ) as any[];

        if (dbMapping.length > 0) {
            const id = Number(dbMapping[0].target_id);
            this.idCache.set(cacheKey, id);
            return { id, exists: true };
        }

        return { id: -1, exists: false };
    }

    async persistMapping(sourceTable: string, sourcePk: any, targetTable: string, targetId: number) {
        const cacheKey = `${targetTable}:${sourcePk}`;
        this.idCache.set(cacheKey, targetId);
        return {
            sql: `INSERT INTO omop_id_mapping (source_table, source_id, target_table, target_id, mapping_type) VALUES (?, ?, ?, ?, ?)`,
            args: [sourceTable, String(sourcePk), targetTable, targetId, 'PRIMARY_KEY']
        };
    }
}

/**
 * Mapping Builder: Generates SQL statements based on manifest rules
 */
export class MappingBuilder {
    constructor(private idService: IdService) {}

    async buildInsertStatement(step: TransformationStep, row: any, generatedId: number | null, sourceTable: string) {
        const columns = ['source_lineage_id'];
        const args: any[] = [row.internal_id || 0];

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
                args.push(row[mapping.split(':')[1]] ?? step.fallback_values?.[targetField] ?? null);
            } else {
                args.push(row[mapping] ?? step.fallback_values?.[targetField] ?? null);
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

    private async handleIdLookup(mapping: string, row: any): Promise<number | null> {
        const parts = mapping.replace('$ID_LOOKUP(', '').replace(')', '').split(', ');
        const targetTbl = parts[0];
        const sourceVal = row[parts[1]] || null;
        if (sourceVal === null) return null;

        const { id } = await this.idService.resolveStableId(targetTbl, sourceVal, "");
        return id === -1 ? null : id;
    }

    private injectStandardTypeConcept(step: TransformationStep, columns: string[], args: any[]) {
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
        return { status: "Success", table: targetTable } as any;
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
        logger.info(`[Transform] Executing structural mapping (${steps.length} steps)`);
        
        const batchSize = manifest.options?.batch_size || 5000;
        const stableIdMapping = manifest.stages?.transformation?.stable_id_mapping !== false;
        const metrics: Record<string, number> = {};
        const allInsertStatements: any[] = [];
        const mappingInserts: any[] = [];
        let totalRows = 0;

        for (const step of steps) {
            const sourceTable = step.source_table || context.source_table || manifest.source_table;
            if (!sourceTable) continue;

            const results = await db.query(`SELECT * FROM ${sourceTable}`) as any[];
            totalRows += results.length;
            metrics[step.target_table] = 0;

            for (const row of results) {
                let generatedId: number | null = null;
                let mappingExists = false;

                if (stableIdMapping && step.pk_mapping_source && step.target_table) {
                    const sourcePk = row[step.pk_mapping_source];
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
            table_metrics: metrics 
        } as any;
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

            const results = await db.query(`SELECT DISTINCT ${sourceColumn} FROM ${step.target_table} WHERE ${standardColumn} IS NULL OR ${standardColumn} = 0`) as any[];
            const sourceValues = results.map(r => r[sourceColumn]).filter(v => !!v);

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
        return { status: "Success", tables_enriched: tablesEnriched } as any;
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
        if (!sourceTable) return { status: "Skipped", message: "No source table" } as any;

        logger.info(`[Profiling] Analyzing source table "${sourceTable}"`);
        const columns = await db.query(`PRAGMA table_info(${sourceTable})`) as any[];
        const profiles: ColumnProfile[] = [];

        const totalRowsRes = await db.query(`SELECT COUNT(*) as count FROM ${sourceTable}`) as any[];
        const totalRows = Number(totalRowsRes[0].count);

        if (totalRows === 0) return { status: "Success", profiles: [] } as any;

        for (const col of columns) {
            const name = col.name;
            const nullCountRes = await db.query(`SELECT COUNT(*) as count FROM ${sourceTable} WHERE ${name} IS NULL`) as any[];
            const nullCount = Number(nullCountRes[0].count);
            
            const uniqueCountRes = await db.query(`SELECT COUNT(DISTINCT ${name}) as count FROM ${sourceTable}`) as any[];
            const uniqueCount = Number(uniqueCountRes[0].count);

            const topValues = await db.query(`
                SELECT ${name} as value, COUNT(*) as count 
                FROM ${sourceTable} 
                GROUP BY ${name} 
                ORDER BY count DESC 
                LIMIT 5
            `) as any[];

            profiles.push({
                columnName: name,
                dataType: col.type,
                nullCount,
                nullPercentage: (nullCount / totalRows) * 100,
                uniqueCount,
                topValues: topValues.map(v => ({ value: v.value, count: Number(v.count) }))
            });
        }

        return { status: "Success", profiles } as any;
    }
}

/**
 * Verification Engine stage: Wraps qualityChecker for consistency with IEngineStage
 */
export class VerificationEngine implements IEngineStage {
    async execute(manifest: ETLManifest, context: ETLContext): Promise<ETLResult> {
        logger.info(`[Verification] Executing automated DQD integrity scan`);
        const targetTables = Object.keys(context.transformation?.table_metrics || {});
        // If results from transformation stage are available in context or we derive them
        let rules: any[] = [];
        try {
            rules = await qualityChecker.executeDQDRules(targetTables) || [];
        } catch (e: any) {
            logger.error(`[HTDE] DQD rules execution failed: ${e}`);
            return { status: "Failure", error: e.message } as any;
        }
        
        if (!Array.isArray(rules)) {
            logger.error(`[HTDE] QualityChecker returned non-array results: ${typeof rules}`);
            rules = [];
        }

        const hasFailures = rules.some((r: any) => r.status === "FAIL");
        return {
            status: hasFailures ? "Failure" : "Success",
            rules
        } as any;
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
    async execute(manifest: ETLManifest, context: ETLContext = {}): Promise<any> {
        logger.info(`[HTDE] Starting multi-stage ingestion loop: ${manifest.manifest_id}`);
        const results: Record<string, any> = {};
        const stageConfigs = manifest.stages || {};
        
        // Define the execution sequence based on standard order
        const executionOrder = ['landing', 'profiling', 'transformation', 'standardization', 'verification'];
        
        for (const stageName of executionOrder) {
            const hasExplicitConfig = (stageConfigs as any)[stageName];
            const shouldRun = hasExplicitConfig || 
                             (stageName === 'transformation' && manifest.steps) || 
                             (stageName === 'profiling' && context.force_profile) ||
                             (stageName === 'verification' && results.transformation);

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
                    } catch (err: any) {
                        logger.error(`[HTDE] Stage "${stageName}" failed critically: ${err.message}`);
                        results[stageName] = { status: "Failure", error: err.message };
                        if (manifest.options?.circuit_breaker) break;
                    }
                }
            }
        }

        // 4. Summarize results for backward compatibility and dashboarding
        const totalGenerated = results.transformation?.records_generated || 0;
        const totalMetrics = results.transformation?.table_metrics || {};
        
        // Final status is "Failure" if any stage reported "Failure" OR if any stage threw an error
        const anyFailure = Object.values(results).some((r: any) => 
            r.status === "Failure" || (Array.isArray(r) && r.some(rule => rule.status === "FAIL"))
        );

        return {
            status: anyFailure ? "Failure" : "Success",
            records_generated: totalGenerated,
            table_metrics: totalMetrics,
            stages: results // Keep detailed stage results
        };
    }

    async executeManifest(manifest: ETLManifest, conceptMap: any, personMap: any): Promise<any> {
        const res = await this.execute(manifest, { conceptMap, personMap });
        console.log("[DEBUG] executeManifest returning:", JSON.stringify(res, null, 2));
        return res;
    }
}

export const declarativeEngine = new DeclarativeEngine();
