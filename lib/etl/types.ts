/**
 * Declarative ETL Core Types
 */

export interface FieldMapping {
    target: string;
    source?: string;
    constant?: string | number | boolean | null;
    transform?: string; // function name: e.g. 'parse_float'
}

export interface TaskDefinition {
    name: string;
    target_table: string;
    domain_filter?: string; // e.g. 'Condition'
    mappings: FieldMapping[];
}

export type MappingMode = 'auto_detected' | 'manual_override' | 'agentic_scout' | 'triple_lock';

export type MappingStatus = 'draft' | 'conflict' | 'violation' | 'low_confidence' | 'verified';

export interface MappingException {
    type: 'DATA_TYPE_MISMATCH' | 'CONSENSUS_SPLIT' | 'DOMAIN_VIOLATION' | 'LOW_CONFIDENCE';
    reason: string;
    message?: string;
    evidence?: string[];
    severity: 'error' | 'warning';
    suggestedFix?: string;
}

export interface MappingLink {
    sourceColumn: string;
    targetTable: string;
    targetColumn: string;
    confidence: number;
    logic: string;
    status: MappingStatus;
    exception?: MappingException;
}

import { ETLManifest } from "./manifest-schema";

export interface IEngineStage {
    execute(manifest: ETLManifest, context: ETLContext): Promise<ETLResult>;
}

export interface ETLContext {
    source_table?: string;
    conceptMap?: Map<string, number>;
    personMap?: Map<string, number>;
    performance_mode?: 'row_by_row' | 'vectorized';
    force_profile?: boolean;
    transformation?: {
        table_metrics: Record<string, number>;
    };
    [key: string]: unknown;
}

export interface ETLResult {
    status: "Success" | "Failure" | "Skipped" | "In_Progress";
    job_id?: string;
    error?: string;
    table?: string;
    records_processed?: number;
    records_generated?: number;
    tables_enriched?: string[];
    table_metrics?: Record<string, number>;
    validation_status?: string;
    profiles?: ColumnProfile[];
    performance_mode?: 'row_by_row' | 'vectorized';
    execution_time_ms?: number;
    message?: string;
    [key: string]: unknown;
}

export interface ColumnProfile {
    columnName: string;
    dataType: string;
    nullCount: number;
    nullPercentage: number;
    uniqueCount: number;
    topValues: Array<{ value: string | number | boolean | null; count: number }>;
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

/**
 * Job & Monitoring Types for Large-Scale Execution
 */
export type JobStatus = 'queued' | 'running' | 'completed' | 'failed' | 'paused';

export interface ConversionJob {
    id: string;
    manifestId: string;
    status: JobStatus;
    progress: number; // 0-100
    startTime: string;
    endTime?: string;
    totalRows: number;
    processedRows: number;
    error?: string;
    chunks: Array<{
        id: string;
        status: JobStatus;
        range: [number, number];
        metrics: Record<string, number>;
    }>;
}

export function sanitizeStagingTableName(name: string): string {
    // 1. Remove file extension if present
    let clean = name.replace(/\.[^/.]+$/, "");
    
    // 2. Remove existing 'upld_' prefix to avoid double-prefixing
    if (clean.startsWith('upld_')) {
        clean = clean.substring(5);
    }
    
    // 3. Sanitize characters: everything that is not alphanumeric becomes an underscore
    // (This matches the client-side logic to avoid multiple character sets)
    clean = clean.replace(/[^a-zA-Z0-9]/g, "_")
                 .replace(/_+/g, "_") // collapse multiple underscores
                 .toLowerCase();
                 
    // 4. Enforce 'upld_' prefix
    return `upld_${clean}`;
}

export function sanitizeColumnName(name: string): string {
    return name.trim()
               .replace(/[^a-zA-Z0-9_]/g, "_")
               .toLowerCase();
}
