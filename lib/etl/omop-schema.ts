/**
 * OMOP CDM v5.4 Core Schema Definitions for Mapping Interface
 * This is a subset of the full CDM for providing UX guidance during the MAP stage.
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

export const OMOP_V54_SCHEMA: Record<string, OmopTable> = {
    'PERSON': {
        name: 'PERSON',
        domain: 'Person',
        description: 'Contains static demographic data for each person in the source.',
        fields: [
            { name: 'person_id', type: 'integer', required: true, description: 'Unique identifier for each person.' },
            { name: 'gender_concept_id', type: 'integer', required: true, isConceptId: true },
            { name: 'year_of_birth', type: 'integer', required: true },
            { name: 'month_of_birth', type: 'integer', required: false },
            { name: 'day_of_birth', type: 'integer', required: false },
            { name: 'birth_datetime', type: 'datetime', required: false },
            { name: 'race_concept_id', type: 'integer', required: true, isConceptId: true },
            { name: 'ethnicity_concept_id', type: 'integer', required: true, isConceptId: true },
            { name: 'location_id', type: 'integer', required: false },
            { name: 'provider_id', type: 'integer', required: false },
            { name: 'care_site_id', type: 'integer', required: false },
            { name: 'person_source_value', type: 'varchar', required: false, isSourceValue: true },
            { name: 'gender_source_value', type: 'varchar', required: false, isSourceValue: true },
            { name: 'race_source_value', type: 'varchar', required: false, isSourceValue: true },
            { name: 'ethnicity_source_value', type: 'varchar', required: false, isSourceValue: true }
        ]
    },
    'OBSERVATION': {
        name: 'OBSERVATION',
        domain: 'Observation',
        description: 'Captures clinical facts about a Person that do not have standardized structured formats.',
        fields: [
            { name: 'observation_id', type: 'integer', required: true },
            { name: 'person_id', type: 'integer', required: true },
            { name: 'observation_concept_id', type: 'integer', required: true, isConceptId: true },
            { name: 'observation_date', type: 'date', required: true },
            { name: 'observation_datetime', type: 'datetime', required: false },
            { name: 'observation_type_concept_id', type: 'integer', required: true, isConceptId: true },
            { name: 'value_as_number', type: 'float', required: false },
            { name: 'value_as_string', type: 'varchar', required: false },
            { name: 'value_as_concept_id', type: 'integer', required: false, isConceptId: true },
            { name: 'qualifier_concept_id', type: 'integer', required: false, isConceptId: true },
            { name: 'unit_concept_id', type: 'integer', required: false, isConceptId: true },
            { name: 'observation_source_value', type: 'varchar', required: false, isSourceValue: true },
            { name: 'observation_source_concept_id', type: 'integer', required: false, isConceptId: true },
            { name: 'unit_source_value', type: 'varchar', required: false, isSourceValue: true },
            { name: 'qualifier_source_value', type: 'varchar', required: false, isSourceValue: true }
        ]
    },
    'CONDITION_OCCURRENCE': {
        name: 'CONDITION_OCCURRENCE',
        domain: 'Condition',
        description: 'Captures clinical conditions, such as diagnoses and signs or symptoms.',
        fields: [
            { name: 'condition_occurrence_id', type: 'integer', required: true },
            { name: 'person_id', type: 'integer', required: true },
            { name: 'condition_concept_id', type: 'integer', required: true, isConceptId: true },
            { name: 'condition_start_date', type: 'date', required: true },
            { name: 'condition_start_datetime', type: 'datetime', required: false },
            { name: 'condition_end_date', type: 'date', required: false },
            { name: 'condition_end_datetime', type: 'datetime', required: false },
            { name: 'condition_type_concept_id', type: 'integer', required: true, isConceptId: true },
            { name: 'stop_reason', type: 'varchar', required: false },
            { name: 'condition_source_value', type: 'varchar', required: false, isSourceValue: true },
            { name: 'condition_source_concept_id', type: 'integer', required: false, isConceptId: true },
            { name: 'condition_status_source_value', type: 'varchar', required: false, isSourceValue: true },
            { name: 'condition_status_concept_id', type: 'integer', required: false, isConceptId: true }
        ]
    },
    'DRUG_EXPOSURE': {
        name: 'DRUG_EXPOSURE',
        domain: 'Drug',
        description: 'Records healthcare events where a Person is exposed to a drug.',
        fields: [
            { name: 'drug_exposure_id', type: 'integer', required: true },
            { name: 'person_id', type: 'integer', required: true },
            { name: 'drug_concept_id', type: 'integer', required: true, isConceptId: true },
            { name: 'drug_exposure_start_date', type: 'date', required: true },
            { name: 'drug_exposure_start_datetime', type: 'datetime', required: false },
            { name: 'drug_exposure_end_date', type: 'date', required: true },
            { name: 'drug_exposure_end_datetime', type: 'datetime', required: false },
            { name: 'verbatim_end_date', type: 'date', required: false },
            { name: 'drug_type_concept_id', type: 'integer', required: true, isConceptId: true },
            { name: 'stop_reason', type: 'varchar', required: false },
            { name: 'refills', type: 'integer', required: false },
            { name: 'quantity', type: 'float', required: false },
            { name: 'days_supply', type: 'integer', required: false },
            { name: 'sig', type: 'varchar', required: false },
            { name: 'route_concept_id', type: 'integer', required: false, isConceptId: true },
            { name: 'lot_number', type: 'varchar', required: false },
            { name: 'drug_source_value', type: 'varchar', required: false, isSourceValue: true },
            { name: 'drug_source_concept_id', type: 'integer', required: false, isConceptId: true },
            { name: 'route_source_value', type: 'varchar', required: false, isSourceValue: true },
            { name: 'dose_unit_source_value', type: 'varchar', required: false, isSourceValue: true }
        ]
    },
    'MEASUREMENT': {
        name: 'MEASUREMENT',
        domain: 'Measurement',
        description: 'Records of structured and measurable clinical facts.',
        fields: [
            { name: 'measurement_id', type: 'integer', required: true },
            { name: 'person_id', type: 'integer', required: true },
            { name: 'measurement_concept_id', type: 'integer', required: true, isConceptId: true },
            { name: 'measurement_date', type: 'date', required: true },
            { name: 'measurement_datetime', type: 'datetime', required: false },
            { name: 'measurement_time', type: 'varchar', required: false },
            { name: 'measurement_type_concept_id', type: 'integer', required: true, isConceptId: true },
            { name: 'operator_concept_id', type: 'integer', required: false, isConceptId: true },
            { name: 'value_as_number', type: 'float', required: false },
            { name: 'value_as_concept_id', type: 'integer', required: false, isConceptId: true },
            { name: 'unit_concept_id', type: 'integer', required: false, isConceptId: true },
            { name: 'range_low', type: 'float', required: false },
            { name: 'range_high', type: 'float', required: false },
            { name: 'measurement_source_value', type: 'varchar', required: false, isSourceValue: true },
            { name: 'measurement_source_concept_id', type: 'integer', required: false, isConceptId: true },
            { name: 'unit_source_value', type: 'varchar', required: false, isSourceValue: true },
            { name: 'value_source_value', type: 'varchar', required: false, isSourceValue: true }
        ]
    }
};
