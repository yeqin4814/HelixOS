/**
 * OMOP Common Data Model & ETL Domain Entities
 */

export interface OmopField {
    name: string;
    type: 'integer' | 'varchar' | 'date' | 'datetime' | 'float';
    required: boolean;
    description?: string;
    isConceptId?: boolean;
    isSourceValue?: boolean;
}

export interface OmopTable {
    name: string;
    domain: string;
    description: string;
    fields: OmopField[];
}

export interface GroundedMappingResult {
    source_value: string;
    source_table?: string;
    source_column?: string;
    proposed_concept_id?: number;
    proposed_concept_name?: string;
    confidence_score?: number;
    domain_id?: string;
    llm_rationale?: string;
    from_reinforcement?: boolean;
    model_version?: string;
    prompt_id?: string;
    audit_link?: string;
    error?: string;
}

export interface StagingStats {
    tableName: string;
    rowCount: number;
    columns: string[];
    sampleData: any[];
}

export interface DemographicRecord {
    gender_concept_id: number;
    year_of_birth?: number;
    race_concept_id: number;
    ethnicity_concept_id: number;
    confidence: number;
    rationale: string;
}

export interface MappingSuggestion {
  source_column: string;
  target_table: string;
  target_column: string;
  confidence: number;
  reasoning: string;
}

export type MappingStatus = 'draft' | 'conflict' | 'violation' | 'low_confidence' | 'verified';

export interface MappingLink {
    sourceColumn: string;
    targetTable: string;
    targetColumn: string;
    confidence: number;
    logic: string;
    status: MappingStatus;
    exception?: MappingException;
}

export interface MappingException {
    type: 'DATA_TYPE_MISMATCH' | 'CONSENSUS_SPLIT' | 'DOMAIN_VIOLATION' | 'LOW_CONFIDENCE';
    reason: string;
    message?: string;
    evidence?: string[];
    severity: 'error' | 'warning';
    suggestedFix?: string;
}

export interface ETLResult {
    status: "Success" | "Failure" | "Skipped" | "In_Progress";
    success?: boolean; // Backward compatibility
    job_id?: string;
    error?: string;
    table?: string;
    records_processed?: number;
    records_generated?: number;
    records_scanned?: number; // Backward compatibility
    tables_enriched?: string[];
    table_metrics?: Record<string, number>;
    validation_status?: string;
    profiles?: ColumnProfile[];
    performance_mode?: 'row_by_row' | 'vectorized';
    execution_time_ms?: number;
    message?: string;
    rules?: any[]; // DQD Rules
    stages?: Record<string, ETLResult>; // Stage-specific results
    tasks?: any[]; // Granular task results
}

export interface ColumnProfile {
    columnName: string;
    dataType: string;
    nullCount: number;
    nullPercentage: number;
    uniqueCount: number;
    topValues: Array<{ value: string | number | boolean | null; count: number }>;
}

export type MappingMode = 'auto_detected' | 'manual_override' | 'agentic_scout' | 'triple_lock';

export interface MappingDecision {
    sourceField: string;
    targetField: string;
    sourceTable: string;
    targetTable: string;
    transformation?: string;
    confidence: number;
    mode: MappingMode;
    agentRationale?: string;
}

export type OMOPStep = 'LOAD' | 'MAP' | 'TRANSFORM' | 'VERIFY';

export interface SchemaValidationResult {
    isValid: boolean;
    errors: string[];
    warnings: string[];
    details: {
        column: string;
        type: string;
        quality: 'High' | 'Medium' | 'Low';
        issue?: string;
    }[];
}

export interface FHIRMappingSuggestion {
    table: string;
    column: string;
    targetResource: string;
    targetElement: string;
    confidence: number;
    rationale: string;
    status: 'suggested' | 'approved' | 'conflict';
}

export interface OMOPConversionState {
    step: OMOPStep;
    pipelineId: string;
    selectedSourceTables: string[];
    mappingDecisions: MappingDecision[];
    activeSkills: Array<{
        id: string;
        name: string;
        description: string;
        status: 'idle' | 'running' | 'completed' | 'failed';
        lastRun?: string;
    }>;
    isTransforming: boolean;
    auditLog: Array<{
        timestamp: string;
        operation: string;
        actor: 'system' | 'researcher' | 'agent';
        details: string;
        integrity_score?: number;
    }>;
}
