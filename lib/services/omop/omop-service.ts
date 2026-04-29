import { 
    IOmopService, 
    IOmopRepository, 
    StagingStats, 
    MappingSuggestion, 
    GroundedMappingResult, 
    ETLResult,
    MappingDecision,
    ColumnProfile
} from "@helix/core-domain";
import { db } from "@/lib/db";
import { SqlOmopRepository } from "@helix/db";
import { clinicalMapper } from "@/lib/etl/ClinicalMapper";
import { declarativeEngine } from "@/lib/etl/declarative-engine";
import { qualityChecker } from "@/lib/etl/QualityChecker";
import { lineageService } from "@/lib/etl/LineageService";
import { generatePropheticMapping } from "@/app/omop-conversion/actions/prophesy-mapping";

export class OmopService implements IOmopService {
    private repository: IOmopRepository;

    constructor(repo?: IOmopRepository) {
        this.repository = repo || new SqlOmopRepository(db);
    }

    async listStagingTables(): Promise<string[]> {
        return this.repository.listStagingTables();
    }

    async getSchemaDetails(tableName: string): Promise<StagingStats> {
        return this.repository.getStagingSchemaDetails(tableName);
    }

    async generateMappingSuggestions(columns: string[], sampleData?: string): Promise<MappingSuggestion[]> {
        // Delegate to the specialized action/service
        return generatePropheticMapping(columns, sampleData);
    }

    async approveMapping(mapping: GroundedMappingResult, userId: string): Promise<void> {
        return clinicalMapper.bulkApproveAndCommit([mapping], userId);
    }

    async saveSchemaMapping(tableName: string, mappings: any[]): Promise<void> {
        return this.repository.saveSchemaMapping(tableName, mappings);
    }

    async profileSourceTable(tableName: string): Promise<ColumnProfile[]> {
        return this.repository.profileSourceTable(tableName);
    }

    async provisionCDM(): Promise<{ success: boolean; tablesCreated: number }> {
        return this.repository.provisionTargetSchema();
    }

    async generateManifest(tableName: string): Promise<any> {
        return this.generateMultiSourceManifest([tableName.toLowerCase()]);
    }

    async generateMultiSourceManifest(tableNames: string[]): Promise<any> {
        const manifestsPerTable = await Promise.all(tableNames.map(async t => {
            const mapping = await this.generateSchemaMapping(t);
            return { tableName: t, mapping };
        }));

        const steps: any[] = [];
        const processedTargets = new Set<string>();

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

    private async generateSchemaMapping(tableName: string): Promise<Record<string, string>> {
        const { columns } = await this.repository.getStagingSchemaDetails(tableName);
        const colNames = columns.map(c => c.toLowerCase());
        
        const mapping: Record<string, string> = {};
        
        const findBest = (patterns: { score: number, regex: RegExp }[], exclude: string[] = []): string | null => {
            let bestCol: string | null = null;
            let maxScore = -1;
            for (const col of colNames) {
                if (exclude.includes(col)) continue;
                let currentMax = 0;
                for (const p of patterns) if (p.regex.test(col)) currentMax = Math.max(currentMax, p.score);
                if (currentMax > maxScore) { maxScore = currentMax; bestCol = col; }
            }
            return maxScore > 0 ? columns[colNames.indexOf(bestCol!)] : null;
        };

        mapping.person_source_value = findBest([{ score: 100, regex: /^person_id$|^patient_id$|^subject_id$/ }]) || 'patient_id';
        mapping.visit_source_value = findBest([{ score: 100, regex: /^visit_id$|^encounter_id$|^visit_occurrence_id$/ }]) || 'visit_id';
        mapping.date_column = findBest([{ score: 100, regex: /date|time|timestamp|dt$/ }]) || 'date';
        mapping.condition_source_value = findBest([{ score: 100, regex: /diag|cond|dx|code/ }]) || 'diagnosis_code';
        mapping.measurement_source_value = findBest([{ score: 100, regex: /lab|meas|test/ }]) || 'lab_code';
        mapping.measurement_value = findBest([{ score: 100, regex: /value|result|val/ }]) || 'value';

        return mapping;
    }

    async executeTransformation(tableNames: string[]): Promise<ETLResult & { manifest_id: string; timestamp: string }> {
        await this.provisionCDM();
        
        const manifest = await this.generateMultiSourceManifest(tableNames);
        const conceptMap = await this.repository.getApprovedMappings();
        const executionResult = await declarativeEngine.executeManifest(manifest, conceptMap as any, {} as any);

        return {
            ...executionResult,
            manifest_id: manifest.manifest_id,
            timestamp: new Date().toISOString()
        };
    }

    async getQASamples(tableName: string, limit: number = 100): Promise<{ samples: any[] }> {
        const samples = await qualityChecker.getQASamples(tableName, limit);
        return { samples };
    }

    async getLineage(targetTable: string, targetId: number, stagingTableName: string): Promise<any> {
        return lineageService.getLineage(targetTable, targetId, stagingTableName);
    }
}

export const omopService = new OmopService();
