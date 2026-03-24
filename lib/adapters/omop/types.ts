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
