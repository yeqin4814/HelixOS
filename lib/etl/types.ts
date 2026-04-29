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

import { 
    MappingMode, MappingStatus, MappingException, MappingLink, 
    ETLResult, ColumnProfile, MappingDecision, OMOPStep, 
    OMOPConversionState 
} from "@helix/core-domain";

export type { 
    MappingMode, MappingStatus, MappingException, MappingLink, 
    ETLResult, ColumnProfile, MappingDecision, OMOPStep, 
    OMOPConversionState 
};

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

export interface PipelineDefinition {
    name: string;
    version: string;
    description?: string;
    strategy: 'sequential' | 'parallel';
    batch_size?: number;
    concurrency?: number;
    tasks: TaskDefinition[];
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
