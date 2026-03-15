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

export interface PipelineDefinition {
    name: string;
    version: string;
    description?: string;
    strategy: 'sequential' | 'parallel';
    batch_size?: number;
    concurrency?: number;
    tasks: TaskDefinition[];
}

export interface ETLResult {
    success: boolean;
    records_scanned: number;
    tasks: {
        name: string;
        records_inserted: number;
        duration_ms: number;
        errors?: string[];
    }[];
}
