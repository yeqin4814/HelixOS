import { db } from '../../db';
import { sanitizeStagingTableName } from '../../etl/types';

import { StagingStats } from './types';

export class SchemaBroker {
    async getStagingSchemaDetails(tableName: string): Promise<StagingStats> {
        const safeTableName = sanitizeStagingTableName(tableName);
        const existsRes = await db.query(`SELECT name FROM sqlite_master WHERE type='table' AND name=?`, [safeTableName]);

        if (existsRes.length === 0) throw new Error(`Staging table ${safeTableName} does not exist`);

        const colsRes = await db.query(`PRAGMA table_info("${safeTableName}")`);
        const columns = colsRes.map((r: any) => r.name);

        const countRes = await db.query(`SELECT COUNT(*) as count FROM "${safeTableName}"`);
        const rowCount = countRes.length > 0 ? Number(countRes[0].count) : 0;

        const sampleRes = await db.query(`SELECT * FROM "${safeTableName}" LIMIT 5`);

        return { tableName: safeTableName, rowCount, columns, sampleData: sampleRes };
    }

    /**
     * Discovers all staging tables currently resident in the database.
     * Looks for tables with the 'upld_' prefix.
     */
    async listStagingTables(): Promise<string[]> {
        const res = await db.query(`SELECT name FROM sqlite_master WHERE type='table' AND name LIKE 'upld_%'`);
        return res.map((r: any) => r.name);
    }

    async generateSchemaMapping(tableName: string): Promise<Record<string, string>> {
        const safeTableName = sanitizeStagingTableName(tableName);
        const colQuery = `PRAGMA table_info("${safeTableName}")`;
        const colsRes = await db.query(colQuery);
        const columns = colsRes.map((r: any) => r.name.toLowerCase());

        const mapping: Record<string, string> = {};
        
        // --- 1. Load Structural Knowledge from Unified Brain ---
        const structuralMemory: Record<string, string> = {};
        try {
            const { searchMemoryGraph } = require("@/packages/core/agents/src/tools/unified-brain");
            
            for (const col of columns) {
                // Search for the semantic purpose of this specific column name
                const matches = await searchMemoryGraph.execute({ 
                    query: `OMOP Mapping for column: ${col}`, 
                    topK: 1 
                }, {});
                
                if (matches && matches.length > 0 && matches[0].score > 0.9) {
                    const target = matches[0].metadata?.target_field;
                    if (target) structuralMemory[col] = target;
                }
            }
        } catch (err) {
            console.warn("[SchemaBroker] Unified Brain lookup failed:", err);
        }

        const findBest = (patterns: { score: number, regex: RegExp, targetKey?: string }[], exclude: string[] = []): string | null => {
            let bestCol: string | null = null;
            let maxScore = -1;
            
            // Check structural memory first
            for (const [col, target] of Object.entries(structuralMemory)) {
                if (exclude.includes(col)) continue;
                // If this column was historically mapped to a target we're looking for, boost it
                const targetKey = patterns[0].targetKey;
                if (targetKey && target === targetKey) {
                    bestCol = col;
                    maxScore = 200; // Super priority
                }
            }

            if (maxScore > 0) return bestCol;

            for (const col of columns) {
                if (exclude.includes(col)) continue;
                let currentMax = 0;
                for (const p of patterns) if (p.regex.test(col)) currentMax = Math.max(currentMax, p.score);
                if (currentMax > maxScore) { maxScore = currentMax; bestCol = col; }
            }
            return maxScore > 0 ? bestCol : null;
        };

        const personCol = findBest([
            { score: 100, regex: /^person_id$|^patient_id$|^subject_id$/, targetKey: 'person_source_value' },
            { score: 95, regex: /^pat_no$|^patient_num$|^subject_num$/ },
            { score: 90, regex: /^pat_id$|^mrn$|^member_id$/ }
        ]);
        mapping.person_source_value = personCol || 'patient_id';

        const visitCol = findBest([
            { score: 100, regex: /^visit_id$|^encounter_id$|^visit_occurrence_id$/, targetKey: 'visit_source_value' },
            { score: 95, regex: /^visit_no$|^enc_no$|^stay_id$/ }
        ], [personCol || '']);
        mapping.visit_source_value = visitCol || 'visit_id';

        mapping.date_column = findBest([
            { score: 100, regex: /^start_date$|^event_date$/, targetKey: 'date_column' },
            { score: 90, regex: /date|time|timestamp|dt$/ }
        ]) || 'date';

        mapping.condition_source_value = findBest([
            { score: 100, regex: /^diagnosis_code$|^condition_code$|^icd_code$/, targetKey: 'condition_source_value' },
            { score: 80, regex: /code/ },
            { score: 60, regex: /diag|cond|dx/ }
        ], [mapping.person_source_value, mapping.visit_source_value]) || 'diagnosis_code';

        mapping.measurement_source_value = findBest([
            { score: 100, regex: /^measurement_code$|^loinc$|^lab_code$/, targetKey: 'measurement_source_value' },
            { score: 80, regex: /lab|meas|test/ }
        ], [mapping.person_source_value, mapping.visit_source_value]) || 'lab_code';

        mapping.measurement_value = findBest([
            { score: 100, regex: /^value$|^result$|^val$/, targetKey: 'measurement_value' },
            { score: 80, regex: /result|val/ }
        ]) || 'value';

        // --- 2. Persist this successful mapping to Unified Brain for future ETLs ---
        return mapping;
    }

    /**
     * Persists manual schema mappings to the Unified Brain for future reference and propagation.
     */
    async saveSchemaMapping(tableName: string, mappings: any[]): Promise<void> {
        // Convert MappingLink[] from UI to Record<string, string> semantic mapping
        const mappingJson: Record<string, string> = {};
        
        // Simple heuristic to populate the expected semantic keys for the transformation engine
        mappings.forEach(m => {
            const targetCol = m.targetColumn.toLowerCase();
            const sourceCol = m.sourceColumn;
            
            if (targetCol.includes('person_id') || targetCol.includes('patient_id')) mappingJson.person_source_value = sourceCol;
            if (targetCol.includes('visit_id') || targetCol.includes('encounter_id')) mappingJson.visit_source_value = sourceCol;
            if (targetCol.includes('date') || targetCol.includes('datetime')) mappingJson.date_column = sourceCol;
            if (targetCol.includes('condition_source_value') || targetCol.includes('diagnosis_code')) mappingJson.condition_source_value = sourceCol;
            if (targetCol.includes('measurement_source_value') || targetCol.includes('lab_code')) mappingJson.measurement_source_value = sourceCol;
            if (targetCol.includes('value_as_number') || targetCol.includes('result')) mappingJson.measurement_value = sourceCol;
        });

        const { upsertMemoryNode } = require("@/packages/core/agents/src/tools/unified-brain");
        await upsertMemoryNode.execute({
            content: `User-Approved Schema Mapping for ${tableName}: ${mappings.length} links established.`,
            type: 'SCHEMA_MAPPING',
            metadata: {
                source_table: tableName,
                mapping_json: JSON.stringify(mappingJson),
                raw_mappings: JSON.stringify(mappings),
                source: 'OPERATIONS_LEAD_HITL'
            }
        }, {});

        console.info(`[SchemaBroker] Persisted manual mapping for ${tableName} to Unified Brain.`);
    }

    /**
     * Generates a full ETL Manifest with Identity-by-Design logic.
     */
    async generateManifest(tableName: string): Promise<any> {
        const mapping = await this.generateSchemaMapping(tableName);
        const safeTableName = tableName.toLowerCase();

        // 1. Synthea-Style Multi-Source Discovery: If we see pointers to other tables, or if tableName is part of a larger set
        // For now, we'll keep the single-table manifest as a fallback but move towards multi-source
        return this.generateMultiSourceManifest([safeTableName]);
    }

    /**
     * Enterprise Cartographer: Generates a cohesive manifest linking multiple source tables.
     */
    async generateMultiSourceManifest(tableNames: string[]): Promise<any> {
        const manifestsPerTable = await Promise.all(tableNames.map(async t => {
            const mapping = await this.generateSchemaMapping(t);
            return { tableName: t, mapping };
        }));

        const steps: any[] = [];
        const processedTargets = new Set<string>();

        // Priority 1: All Person records (from any table identifying as a patient source)
        for (const meta of manifestsPerTable) {
            const isPatientTable = meta.tableName.includes('patient') || meta.tableName.includes('person');
            if (isPatientTable && !processedTargets.has('omop_person')) {
                steps.push({
                    target_table: 'omop_person',
                    target_id_column: 'person_id',
                    pk_mapping_source: meta.mapping.person_source_value,
                    source_table: meta.tableName,
                    deduplicate: true,
                    mappings: {
                        person_source_value: meta.mapping.person_source_value,
                        gender_concept_id: '8532',
                        year_of_birth: '1980',
                    }
                });
                processedTargets.add('omop_person');
            }
        }

        // Priority 2: All Visit records
        for (const meta of manifestsPerTable) {
            const isVisitTable = meta.tableName.includes('encounter') || meta.tableName.includes('visit');
            if (isVisitTable && !processedTargets.has('omop_visit_occurrence')) {
                steps.push({
                    target_table: 'omop_visit_occurrence',
                    target_id_column: 'visit_occurrence_id',
                    pk_mapping_source: meta.mapping.visit_source_value,
                    source_table: meta.tableName,
                    deduplicate: true,
                    mappings: {
                        person_id: `$ID_LOOKUP(omop_person, ${meta.mapping.person_source_value})`,
                        visit_source_value: meta.mapping.visit_source_value,
                        visit_start_date: meta.mapping.date_column,
                        visit_concept_id: '9202',
                    }
                });
                processedTargets.add('omop_visit_occurrence');
            }
        }

        // Priority 3: Clinical Content (Conditions, Measurements, etc.)
        for (const meta of manifestsPerTable) {
            const isConditionTable = meta.tableName.includes('condition') || meta.tableName.includes('diagnosis');
            if (isConditionTable) {
                steps.push({
                    target_table: 'omop_condition_occurrence',
                    target_id_column: 'condition_occurrence_id',
                    pk_mapping_source: 'internal_id',
                    source_table: meta.tableName,
                    domain_id: 'Condition',
                    mappings: {
                        person_id: `$ID_LOOKUP(omop_person, ${meta.mapping.person_source_value})`,
                        visit_occurrence_id: `$ID_LOOKUP(omop_visit_occurrence, ${meta.mapping.visit_source_value})`,
                        condition_concept_id: '$TARGET_CONCEPT_ID',
                        condition_source_value: meta.mapping.condition_source_value,
                        condition_start_date: meta.mapping.date_column,
                    }
                });
            }

            const isMeasurementTable = meta.tableName.includes('observation') || meta.tableName.includes('measurement') || meta.tableName.includes('lab');
            if (isMeasurementTable) {
                steps.push({
                    target_table: 'omop_measurement',
                    target_id_column: 'measurement_id',
                    pk_mapping_source: 'internal_id',
                    source_table: meta.tableName,
                    domain_id: 'Measurement',
                    mappings: {
                        person_id: `$ID_LOOKUP(omop_person, ${meta.mapping.person_source_value})`,
                        visit_occurrence_id: `$ID_LOOKUP(omop_visit_occurrence, ${meta.mapping.visit_source_value})`,
                        measurement_concept_id: '$TARGET_CONCEPT_ID',
                        measurement_source_value: meta.mapping.measurement_source_value,
                        measurement_date: meta.mapping.date_column,
                        value_as_number: meta.mapping.measurement_value,
                    }
                });
            }
        }

        return {
            manifest_id: `omop_v5.4_multi_${Date.now()}`,
            steps,
            options: {
                batch_size: 5000,
                skip_duplicates: true
            }
        };
    }
}
