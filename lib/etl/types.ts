/**
 * Declarative ETL Core Types
 */

export interface FieldMapping {
    target: string;
    source?: string;
    constant?: any;
    transform?: string; // function name: e.g. 'parse_float'
}

export interface TaskDefinition {
    name: string;
    target_table: string;
    domain_filter?: string; // e.g. 'Condition'
    mappings: FieldMapping[];
}

export type MappingMode = 'auto_detected' | 'manual_override' | 'agentic_scout';

export interface IEngineStage {
    execute(manifest: any, context: any): Promise<any>;
}

export interface ETLContext {
    source_table?: string;
    conceptMap?: Map<string, any>;
    personMap?: Map<string, any>;
    [key: string]: any;
}

export interface ETLResult {
    status: "Success" | "Failure" | "Skipped";
    error?: string;
    table?: string;
    records_processed?: number;
    records_generated?: number;
    tables_enriched?: string[];
    table_metrics?: Record<string, number>;
    validation_status?: string;
    profiles?: ColumnProfile[];
    [key: string]: any;
}

export interface ColumnProfile {
    columnName: string;
    dataType: string;
    nullCount: number;
    nullPercentage: number;
    uniqueCount: number;
    topValues: Array<{ value: any; count: number }>;
}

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

export interface PipelineDefinition {
    name: string;
    version: string;
    description?: string;
    strategy: 'sequential' | 'parallel';
    batch_size?: number;
    concurrency?: number;
    tasks: TaskDefinition[];
}

// TaskResult moved into ETLResult mapping

export type OMOPStep = 'LOAD' | 'MAP' | 'TRANSFORM' | 'VERIFY';

export interface AgenticSkill {
    id: string;
    name: string;
    description: string;
    status: 'idle' | 'running' | 'completed' | 'failed';
    lastRun?: string;
}

export interface OMOPConversionState {
    step: OMOPStep;
    pipelineId: string;
    selectedSourceTables: string[];
    mappingDecisions: MappingDecision[];
    activeSkills: AgenticSkill[];
    isTransforming: boolean;
    auditLog: ConversionAudit[];
}

export interface ConversionAudit {
    timestamp: string;
    operation: string;
    actor: 'system' | 'researcher' | 'agent';
    details: string;
    integrity_score?: number;
}
