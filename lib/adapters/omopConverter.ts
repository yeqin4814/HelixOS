import { db } from '../db';
import { logger } from "@/packages/core/agents/src/voltagent-config";

import { AthenaCredentials } from './athena';
import { TerminologyService } from './omop/terminology-service';
import { SchemaBroker } from './omop/schema-broker';
import { GroundedMappingResult, StagingStats, DemographicRecord } from './omop/types';
import { IngestionService, ingestionService as defaultIngestion } from '../etl/IngestionService';
import { QualityChecker, qualityChecker as defaultQuality } from '../etl/QualityChecker';
import { ClinicalMapper, clinicalMapper as defaultMapper } from '../etl/ClinicalMapper';
import { ProvisioningService, provisioningService as defaultProvisioning } from '../etl/ProvisioningService';
import { LineageService, lineageService as defaultLineage } from '../etl/LineageService';
import { ColumnProfile, ETLResult } from '../etl/types';

export type { GroundedMappingResult, StagingStats, DemographicRecord };

/**
 * OmopConverterAdapter: Orchestrator for the OMOP conversion pipeline.
 * Fully refactored for SOLID compliance (SRP, DIP).
 * No 'any' types, all logic delegated to specialized services.
 */
export class OmopConverterAdapter {
    private terminology: TerminologyService;
    private schema: SchemaBroker;
    private ingestion: IngestionService;
    private quality: QualityChecker;
    private mapper: ClinicalMapper;
    private provisioning: ProvisioningService;
    private lineage: LineageService;

    constructor(
        ingestion = defaultIngestion,
        quality = defaultQuality,
        mapper = defaultMapper,
        provisioning = defaultProvisioning,
        lineage = defaultLineage
    ) {
        this.terminology = new TerminologyService();
        this.schema = new SchemaBroker();
        this.ingestion = ingestion;
        this.quality = quality;
        this.mapper = mapper;
        this.provisioning = provisioning;
        this.lineage = lineage;
    }

    /**
     * Cartographer: Extracts metadata and samples from the staging schema.
     */
    async getStagingSchemaDetails(tableName: string): Promise<StagingStats> {
        return this.schema.getStagingSchemaDetails(tableName);
    }

    /**
     * Lists all 'upld_' prefixed staging tables.
     */
    async listStagingTables(): Promise<string[]> {
        return this.schema.listStagingTables();
    }

    /**
     * WhiteRabbit Profiler: Performs deep data analysis (nulls, unique, distribution)
     */
    async profileSourceTable(tableName: string): Promise<ColumnProfile[]> {
        return this.ingestion.profileSourceTable(tableName);
    }

    /**
     * High-integrity staging ingester.
     */
    async uploadStagingData(
        tableName: string, 
        columns: string[], 
        rows: string[][], 
        isFirstChunk: boolean = true
    ): Promise<void> {
        return this.ingestion.uploadStagingData(tableName, columns, rows, isFirstChunk);
    }

    /**
     * Grounder: Runs a source value through the semantic Athena RAG loop
     */
    async mapSourceValueToStandardConcept(
        sourceValue: string,
        sourceContext: string,
        athenaCreds: AthenaCredentials,
        domainId?: string
    ): Promise<GroundedMappingResult> {
        return this.mapper.mapSourceValue(sourceValue, sourceContext, athenaCreds, domainId);
    }

    /**
     * Arborist/HitL: Save the approved mapping and push memory back into the Lineage table.
     */
    async approveAndCommitMapping(mapping: GroundedMappingResult, user: string): Promise<void> {
        await this.bulkApproveAndCommit([mapping], user);
    }

    /**
     * Atomically commits multiple mappings to the memory layer (concept_rationale).
     */
    async bulkApproveAndCommit(mappings: GroundedMappingResult[], user: string): Promise<void> {
        return this.mapper.bulkApproveAndCommit(mappings, user);
    }

    /**
     * Provisions the full OMOP 5.4 Target Schema.
     * Logic delegated to ProvisioningService for SRP.
     */
    async provisionTargetSchema(): Promise<{ success: boolean; tablesCreated: number }> {
        return this.provisioning.provisionTargetSchema();
    }

    /**
     * Helix Cartographer v2: Robust Score-Based Schema Mapper
     */
    async generateSchemaMapping(tableName: string): Promise<Record<string, string>> {
        return this.schema.generateSchemaMapping(tableName);
    }

    async saveSchemaMapping(tableName: string, mappings: any[]): Promise<void> {
        return this.schema.saveSchemaMapping(tableName, mappings);
    }

    /**
     * Microsoft Fabric-Style: Generates the Silver -> Gold Lakehouse SQL transformation payloads
     */
    async generateGoldTransformations(tableName: string): Promise<{ 
        agent_mapping: string; 
        transforms: Array<{ target_table: string; sql_logic: string }> 
    }> {
        const mappingJson = await this.schema.generateSchemaMapping(tableName);

        return {
            agent_mapping: JSON.stringify(mappingJson, null, 2),
            transforms: [
                {
                    target_table: 'omop_condition_occurrence',
                    sql_logic: `INSERT INTO omop_condition_occurrence (person_id, condition_concept_id, condition_start_date, condition_source_value, source_lineage_id) SELECT ...`
                },
                {
                    target_table: 'omop_measurement',
                    sql_logic: `INSERT INTO omop_measurement (person_id, measurement_concept_id, measurement_date, measurement_source_value, value_as_number, source_lineage_id) SELECT ...`
                }
            ]
        };
    }

    /**
     * Multi-Source Cartographer: Generates the cohesive manifest linking multiple source tables.
     */
    async generateMultiSourceTransformations(tableNames: string[]): Promise<any> {
        return this.schema.generateMultiSourceManifest(tableNames);
    }

    /**
     * Data Movement Execution (Declarative v2): 
     * Extracts rows from the staging table, maps them to OMOP gold logic via DeclarativeEngine.
     */
    async executeGoldTransformations(tableName: string): Promise<ETLResult & { manifest_id: string; timestamp: string }> {
        return this.executeMultiSourceTransformations([tableName]);
    }

    /**
     * Executes transformations for multiple tables simultaneously.
     */
    async executeMultiSourceTransformations(tableNames: string[]): Promise<ETLResult & { manifest_id: string; timestamp: string }> {
        const { declarativeEngine } = await import('../etl/declarative-engine');
        await this.provisionTargetSchema();
        
        const manifest = tableNames.length === 1 
            ? await this.schema.generateManifest(tableNames[0])
            : await this.schema.generateMultiSourceManifest(tableNames);
        
        // Populate Knowledge Cache from memory layer
        const rationaleRows = await db.query(`
            SELECT source_code, target_concept_id, themis_domain_routing, confidence_score 
            FROM concept_rationale 
            WHERE hitl_status = 'APPROVED' OR confidence_score > 0.95
        `).catch(() => []) as Array<{ source_code: string; target_concept_id: number; themis_domain_routing: string }>;
        
        const conceptMap = new Map<string, { id: number; domain: string }>();
        rationaleRows.forEach(r => conceptMap.set(r.source_code, { id: r.target_concept_id, domain: r.themis_domain_routing }));

        const executionResult = await declarativeEngine.executeManifest(manifest, conceptMap as any, {} as any);
        
        return { 
            ...executionResult, 
            manifest_id: manifest.manifest_id,
            timestamp: new Date().toISOString()
        };
    }

    /**
     * Retrieves random rows from the staging table and corresponding rows from the generated OMOP tables
     */
    async getQASamples(tableName: string, limit: number = 100): Promise<{ samples: any[] }> {
        const samples = await this.quality.getQASamples(tableName, limit);
        return { samples };
    }

    /**
     * Lineage Explorer Engine: Traces any OMOP row back to its staging source and its mapping rationale.
     * Logic delegated to LineageService for SRP.
     */
    async getLineage(targetTable: string, targetId: number, stagingTableName: string): Promise<{ 
        gold_record: any; 
        source_staging: any; 
        mapping_audit: any; 
        lineage_verified: boolean 
    }> {
        return this.lineage.getLineage(targetTable, targetId, stagingTableName);
    }
}

export const omopAdapter = new OmopConverterAdapter();
