import { 
    StagingStats, 
    MappingSuggestion, 
    GroundedMappingResult, 
    ETLResult, 
    ColumnProfile,
    MappingDecision,
    OMOPConversionState
} from './entities';

export interface IOmopRepository {
    listStagingTables(): Promise<string[]>;
    getStagingSchemaDetails(tableName: string): Promise<StagingStats>;
    profileSourceTable(tableName: string): Promise<ColumnProfile[]>;
    provisionTargetSchema(): Promise<{ success: boolean; tablesCreated: number }>;
    saveSchemaMapping(tableName: string, mappings: MappingDecision[]): Promise<void>;
    getApprovedMappings(): Promise<Map<string, { id: number; domain: string }>>;
}

export interface IOmopService {
    // Discovery
    listStagingTables(): Promise<string[]>;
    getSchemaDetails(tableName: string): Promise<StagingStats>;
    
    // Mapping
    generateMappingSuggestions(columns: string[], sampleData?: string): Promise<MappingSuggestion[]>;
    approveMapping(mapping: GroundedMappingResult, userId: string): Promise<void>;
    saveSchemaMapping(tableName: string, mappings: any[]): Promise<void>;
    
    // Transformation
    provisionCDM(): Promise<{ success: boolean; tablesCreated: number }>;
    generateManifest(tableName: string): Promise<any>;
    generateMultiSourceManifest(tableNames: string[]): Promise<any>;
    executeTransformation(tableNames: string[]): Promise<ETLResult & { manifest_id: string; timestamp: string }>;
    
    // Quality & Lineage
    getQASamples(tableName: string, limit?: number): Promise<{ samples: any[] }>;
    getLineage(targetTable: string, targetId: number, stagingTableName: string): Promise<any>;
}
