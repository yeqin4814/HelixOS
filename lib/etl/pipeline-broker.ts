import { db } from '../db';
import { logger } from '../agents/voltagent-config';
import { PipelineDefinition, TaskDefinition, ETLResult } from './types';
import * as yaml from 'yaml';
import * as fs from 'fs';

export class PipelineBroker {
    private config: PipelineDefinition;

    constructor(configPath: string) {
        const file = fs.readFileSync(configPath, 'utf8');
        this.config = yaml.parse(file);
    }

    async execute(sourceTable: string, externalConceptMap: any, personMap: Record<string, number>): Promise<ETLResult> {
        logger.info(`[PipelineBroker] Starting execution: ${sourceTable} -> OMOP Gold`);
        
        const sourceRows = await db.query(`SELECT * FROM ${sourceTable}`);
        // console.log(`[PipelineBroker DEBUG] sourceRows is array:`, Array.isArray(sourceRows), 'length:', sourceRows?.length);
        
        const result: ETLResult = {
            status: "Success",
            records_scanned: sourceRows?.length || 0,
            records_processed: 0,
            tasks: []
        };

        for (const task of this.config.tasks) {
            const taskStart = Date.now();
            logger.info(`[PipelineBroker] Running Task: ${task.name}`);
            
            try {
                const inserted = await this.executeTask(task, sourceRows, externalConceptMap, personMap);
                result.tasks.push({
                    name: task.name,
                    records_inserted: inserted,
                    duration_ms: Date.now() - taskStart
                });
            } catch (e: any) {
                console.error(`[PipelineBroker ERROR] Task ${task.name} failed:`, e);
                logger.error(`[PipelineBroker] Task ${task.name} failed: ${e.message}`);
                result.status = "Failure";
            }
        }

        result.records_processed = result.tasks.reduce((sum: number, t: any) => sum + (t.records_inserted || 0), 0);

        return result;
    }

    private async executeTask(task: TaskDefinition, sourceRows: any[], externalConceptMap: any, personMap: Record<string, number>): Promise<number> {
        let totalInserted = 0;
        const batchSize = this.config.batch_size || 5000;
        
        const conceptMap = new Map<string, any>();
        if (externalConceptMap && typeof externalConceptMap.forEach === 'function') {
            externalConceptMap.forEach((v: any, k: string) => conceptMap.set(k, v));
        } else if (externalConceptMap) {
            Object.entries(externalConceptMap).forEach(([k, v]) => conceptMap.set(k, v));
        }

        const chunks: any[][] = [];
        for (let i = 0; i < sourceRows.length; i += batchSize) {
            chunks.push(sourceRows.slice(i, i + batchSize));
        }

        const processChunk = async (chunk: any[]) => {
            const batchVals: any[][] = [];
            for (const r of chunk) {
                const sourceCode = this.getSourceValue(task, r);
                if (!sourceCode) continue;

                const mapInfo = conceptMap.get(sourceCode);
                if (task.domain_filter && mapInfo?.domain?.toLowerCase() !== task.domain_filter.toLowerCase()) {
                    continue;
                }

                const targetRow: any[] = [];
                for (const m of task.mappings) {
                    let val: any = null;
                    if (m.constant !== undefined) {
                        val = m.constant;
                    } else if (m.source) {
                        if (m.source === '$person_id') {
                            val = personMap[r['patient_id']] || personMap[r['person_id']] || 0;
                        } else if (m.source === '$mapped_concept_id') {
                            val = mapInfo?.id || 0;
                        } else if (m.source === '$internal_id') {
                            val = r.internal_id;
                        } else {
                            val = r[m.source] || null;
                        }
                    }

                    if (m.transform === 'parse_float' && val !== null) {
                        val = parseFloat(String(val)) || 0.0;
                    }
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
                    const columns = task.mappings.map(m => m.target).join(', ');
                    const placeholders = task.mappings.map(() => '?').join(', ');
                    const rowsPerQuery = Math.floor(900 / task.mappings.length);
                    for (let k = 0; k < subBatch.length; k += rowsPerQuery) {
                        const finalBatch = subBatch.slice(k, k + rowsPerQuery);
                        const finalPlaceholders = finalBatch.map(() => `(${placeholders})`).join(', ');
                        await db.execute(`INSERT INTO ${task.target_table} (${columns}) VALUES ${finalPlaceholders}`, finalBatch.flat());
                        totalInserted += finalBatch.length;
                    }
                }
            }
        }

        return totalInserted;
    }

    private getSourceValue(task: TaskDefinition, row: any): string | null {
        // Priority: find mapping that targets the primary domain source_value (e.g. condition_source_value, measurement_source_value)
        const primaryMapping = task.mappings.find(m => 
            m.target.includes('source_value') && 
            !m.target.includes('unit') && 
            !m.target.includes('route') &&
            !m.target.includes('qualifier')
        );
        
        if (primaryMapping?.source) {
             return row[primaryMapping.source];
        }
        
        // Fallback: search for common source columns
        return row['lab_test'] || row['condition_name'] || row['source_code'] || null;
    }
}
