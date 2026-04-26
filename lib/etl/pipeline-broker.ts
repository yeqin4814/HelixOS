import { IDatabase } from '../db/types';
import { logger } from "@/packages/core/agents/src/voltagent-config";
import { PipelineDefinition, TaskDefinition, ETLResult } from './types';
import { TransformerRegistry } from './transformers';
import * as yaml from 'yaml';
import * as fs from 'fs';

/**
 * PipelineBroker: Coordinator for 4-stage declarative ETL pipelines.
 * Adheres to SOLID: 
 * - SRP: Orchestration only (delegates mapping and batching).
 * - OCP: Extensible through TransformerRegistry.
 * - DIP: Injects IDatabase dependency.
 */
export class PipelineBroker {
    private config: PipelineDefinition;

    constructor(configPath: string, private readonly db: IDatabase) {
        const file = fs.readFileSync(configPath, 'utf8');
        this.config = yaml.parse(file);
    }

    async execute(sourceTable: string, externalConceptMap: any, personMap: Record<string, number>): Promise<ETLResult> {
        logger.info(`[PipelineBroker] Starting execution: ${sourceTable} -> OMOP Gold`);
        
        const sourceRows = await this.db.query(`SELECT * FROM ${sourceTable}`);
        
        const result: ETLResult = {
            status: "Success",
            records_scanned: sourceRows?.length || 0,
            records_processed: 0,
            tasks: []
        };

        for (const task of this.config.tasks) {
            const taskStart = Date.now();
            
            try {
                const inserted = await this.executeTask(task, sourceRows, externalConceptMap, personMap);
                (result.tasks as any[]).push({
                    name: task.name,
                    records_inserted: inserted,
                    duration_ms: Date.now() - taskStart
                });
            } catch (e: any) {
                logger.error(`[PipelineBroker ERROR] Task ${task.name} failed: ${e.message}`);
                result.status = "Failure";
            }
        }

        result.records_processed = (result.tasks as any[]).reduce((sum: number, t: any) => sum + (t.records_inserted || 0), 0);
        return result;
    }

    private async executeTask(task: TaskDefinition, sourceRows: any[], externalConceptMap: any, personMap: Record<string, number>): Promise<number> {
        let totalInserted = 0;
        const batchSize = this.config.batch_size || 5000;
        const conceptMap = this.normalizeConceptMap(externalConceptMap);
        
        const chunks: any[][] = [];
        for (let i = 0; i < sourceRows.length; i += batchSize) {
            chunks.push(sourceRows.slice(i, i + batchSize));
        }

        const processChunk = async (chunk: any[]) => {
            const batchVals: any[][] = [];
            for (const row of chunk) {
                const sourceCode = this.getSourceValue(task, row);
                if (!sourceCode) continue;

                const mapInfo = conceptMap.get(sourceCode);
                if (task.domain_filter && mapInfo?.domain?.toLowerCase() !== task.domain_filter.toLowerCase()) {
                    continue;
                }

                const targetRow: any[] = [];
                for (const mapping of task.mappings) {
                    let val: any = null;
                    if (mapping.constant !== undefined) {
                        val = mapping.constant;
                    } else if (mapping.source) {
                        val = this.resolveSourceValue(mapping.source, row, mapInfo, personMap);
                    }

                    // Applying transformation via Strategy (OCP)
                    const transformer = TransformerRegistry.resolve(mapping.transform);
                    val = transformer.transform(val);
                    
                    targetRow.push(val);
                }
                batchVals.push(targetRow);
            }
            return batchVals;
        };

        const concurrency = this.config?.concurrency || 4;
        for (let i = 0; i < chunks.length; i += concurrency) {
            const batchPromises = chunks.slice(i, i + concurrency).map(processChunk);
            const batchResults = await Promise.all(batchPromises);
            
            for (const subBatch of batchResults) {
                if (subBatch.length > 0) {
                    await this.persistBatch(task, subBatch);
                    totalInserted += subBatch.length;
                }
            }
        }

        return totalInserted;
    }

    private normalizeConceptMap(external: any): Map<string, any> {
        const map = new Map<string, any>();
        if (!external) return map;
        
        if (typeof external.forEach === 'function') {
            external.forEach((v: any, k: string) => map.set(k, v));
        } else {
            Object.entries(external).forEach(([k, v]) => map.set(k, v));
        }
        return map;
    }

    private resolveSourceValue(source: string, row: any, mapInfo: any, personMap: Record<string, number>): any {
        if (source === '$person_id') return personMap[row['patient_id']] || personMap[row['person_id']] || 0;
        if (source === '$mapped_concept_id') return mapInfo?.id || 0;
        if (source === '$internal_id') return row.internal_id;
        return row[source] || null;
    }

    private async persistBatch(task: TaskDefinition, records: any[][]) {
        const columns = task.mappings.map(m => m.target).join(', ');
        const placeholders = task.mappings.map(() => '?').join(', ');
        const maxPlaceholders = 900; // SQLite limit protection
        const rowsPerQuery = Math.floor(maxPlaceholders / task.mappings.length);
        
        for (let k = 0; k < records.length; k += rowsPerQuery) {
            const finalBatch = records.slice(k, k + rowsPerQuery);
            const finalPlaceholders = finalBatch.map(() => `(${placeholders})`).join(', ');
            await this.db.execute(`INSERT INTO ${task.target_table} (${columns}) VALUES ${finalPlaceholders}`, finalBatch.flat());
        }
    }

    private getSourceValue(task: TaskDefinition, row: any): string | null {
        const primaryMapping = task.mappings.find(m => 
            m.target.includes('source_value') && 
            !m.target.includes('unit') && 
            !m.target.includes('route') &&
            !m.target.includes('qualifier')
        );
        
        return primaryMapping?.source ? row[primaryMapping.source] : (row['lab_test'] || row['condition_name'] || row['source_code'] || null);
    }
}
