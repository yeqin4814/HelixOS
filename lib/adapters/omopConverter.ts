import { logger } from "@/packages/core/agents/src/voltagent-config";

import { AthenaCredentials } from './athena';
import { omopService, OmopService } from '../services/omop/omop-service';
import { GroundedMappingResult, StagingStats, DemographicRecord, ColumnProfile, ETLResult, MappingDecision } from "@helix/core-domain";

export type { GroundedMappingResult, StagingStats, DemographicRecord };

/**
 * OmopConverterAdapter: Orchestrator for the OMOP conversion pipeline.
 * Fully refactored to delegate to OmopService (Clean Architecture).
 */
export class OmopConverterAdapter {
    private service: OmopService;

    constructor(service = omopService) {
        this.service = service;
    }

    async getStagingSchemaDetails(tableName: string): Promise<StagingStats> {
        return this.service.getSchemaDetails(tableName);
    }

    async listStagingTables(): Promise<string[]> {
        return this.service.listStagingTables();
    }

    async profileSourceTable(tableName: string): Promise<ColumnProfile[]> {
        // This is still in IngestionService, but service handles orchestration
        const { ingestionService } = await import('../etl/IngestionService');
        return ingestionService.profileSourceTable(tableName);
    }

    async uploadStagingData(
        tableName: string, 
        columns: string[], 
        rows: string[][], 
        isFirstChunk: boolean = true
    ): Promise<void> {
        const { ingestionService } = await import('../etl/IngestionService');
        return ingestionService.uploadStagingData(tableName, columns, rows, isFirstChunk);
    }

    async mapSourceValueToStandardConcept(
        sourceValue: string,
        sourceContext: string,
        athenaCreds: AthenaCredentials,
        domainId?: string
    ): Promise<GroundedMappingResult> {
        const { clinicalMapper } = await import('../etl/ClinicalMapper');
        return clinicalMapper.mapSourceValue(sourceValue, sourceContext, athenaCreds, domainId);
    }

    async approveAndCommitMapping(mapping: GroundedMappingResult, user: string): Promise<void> {
        return this.service.approveMapping(mapping, user);
    }

    async bulkApproveAndCommit(mappings: GroundedMappingResult[], user: string): Promise<void> {
        const { clinicalMapper } = await import('../etl/ClinicalMapper');
        return clinicalMapper.bulkApproveAndCommit(mappings, user);
    }

    async provisionTargetSchema(): Promise<{ success: boolean; tablesCreated: number }> {
        return this.service.provisionCDM();
    }

    async generateSchemaMapping(tableName: string): Promise<Record<string, string>> {
        // OmopService now handles manifest generation which includes mapping
        const manifest = await this.service.generateManifest(tableName);
        return manifest.steps[0]?.mappings || {};
    }

    async saveSchemaMapping(tableName: string, mappings: any[]): Promise<void> {
        // This should use repository directly or service
        const { db } = await import('../db');
        const { SqlOmopRepository } = await import('@/packages/core/db/src/repositories/sql-omop-repository');
        const repo = new SqlOmopRepository(db);
        return repo.saveSchemaMapping(tableName, mappings);
    }

    async generateGoldTransformations(tableName: string): Promise<{ 
        agent_mapping: string; 
        transforms: Array<{ target_table: string; sql_logic: string }> 
    }> {
        const manifest = await this.service.generateManifest(tableName);

        return {
            agent_mapping: JSON.stringify(manifest.steps[0]?.mappings || {}, null, 2),
            transforms: manifest.steps.map((s: any) => ({
                target_table: s.target_table,
                sql_logic: `Transformation for ${s.target_table} from ${s.source_table}`
            }))
        };
    }

    async generateMultiSourceTransformations(tableNames: string[]): Promise<any> {
        return this.service.generateMultiSourceManifest(tableNames);
    }

    async executeGoldTransformations(tableName: string): Promise<ETLResult & { manifest_id: string; timestamp: string }> {
        return this.service.executeTransformation([tableName]);
    }

    async executeMultiSourceTransformations(tableNames: string[]): Promise<ETLResult & { manifest_id: string; timestamp: string }> {
        return this.service.executeTransformation(tableNames);
    }

    async getQASamples(tableName: string, limit: number = 100): Promise<{ samples: any[] }> {
        return this.service.getQASamples(tableName, limit);
    }

    async getLineage(targetTable: string, targetId: number, stagingTableName: string): Promise<{ 
        gold_record: any; 
        source_staging: any; 
        mapping_audit: any; 
        lineage_verified: boolean 
    }> {
        return this.service.getLineage(targetTable, targetId, stagingTableName);
    }
}

export const omopAdapter = new OmopConverterAdapter();
