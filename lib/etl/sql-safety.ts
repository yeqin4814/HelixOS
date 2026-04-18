/**
 * SQL Safety: Whitelist-based identifier validation for OMOP CDM
 *
 * Prevents SQL injection by rejecting any table/column name not in
 * the known OMOP CDM schema.
 */

// ── OMOP CDM v5.4 table whitelist ──────────────────────────────────

export const OMOP_TABLE_WHITELIST = new Set([
  "person",
  "observation",
  "observation_period",
  "condition_occurrence",
  "drug_exposure",
  "procedure_occurrence",
  "measurement",
  "visit_occurrence",
  "death",
  "specimen",
  "note",
  "drug_era",
  "condition_era",
  "concept",
  "concept_relationship",
  "concept_ancestor",
  "vocabulary",
  "domain",
  "concept_class",
  "relationship",
  "source_to_concept_map",
  "cdm_source",
  "care_site",
  "provider",
  "location",
  "payer_plan_period",
  "cost",
  // Internal tables used by the ETL engine
  "omop_id_mapping",
]);

// ── Valid identifier pattern (alphanumeric + underscore only) ───────

const SAFE_IDENTIFIER_RE = /^[a-z][a-z0-9_]*$/i;

// ── Column whitelist (common OMOP CDM columns) ─────────────────────

export const OMOP_COLUMN_WHITELIST = new Set([
  // IDs
  "person_id", "observation_id", "condition_occurrence_id", "drug_exposure_id",
  "procedure_occurrence_id", "measurement_id", "visit_occurrence_id", "death_id",
  "specimen_id", "note_id", "observation_period_id", "drug_era_id", "condition_era_id",
  "concept_id", "concept_relationship_id", "concept_ancestor_id", "vocabulary_id",
  "domain_id", "concept_class_id", "relationship_id", "source_to_concept_map_id",
  "care_site_id", "provider_id", "location_id", "payer_plan_period_id", "cost_id",
  // Common columns
  "source_lineage_id", "internal_id", "id",
  "year_of_birth", "month_of_birth", "day_of_birth", "birth_datetime",
  "gender_concept_id", "gender_source_value", "gender_source_concept_id",
  "race_concept_id", "race_source_value", "race_source_concept_id",
  "ethnicity_concept_id", "ethnicity_source_value", "ethnicity_source_concept_id",
  "person_source_value", "location_id",
  "condition_concept_id", "condition_start_date", "condition_start_datetime",
  "condition_end_date", "condition_end_datetime", "condition_type_concept_id",
  "condition_status_concept_id", "condition_source_value", "condition_source_concept_id",
  "drug_concept_id", "drug_exposure_start_date", "drug_exposure_start_datetime",
  "drug_exposure_end_date", "drug_exposure_end_datetime", "drug_type_concept_id",
  "drug_source_value", "drug_source_concept_id",
  "procedure_concept_id", "procedure_date", "procedure_datetime",
  "procedure_type_concept_id", "procedure_source_value", "procedure_source_concept_id",
  "measurement_concept_id", "measurement_date", "measurement_datetime",
  "measurement_type_concept_id", "measurement_source_value", "measurement_source_concept_id",
  "value_as_number", "value_as_concept_id", "unit_concept_id", "unit_source_value",
  "observation_concept_id", "observation_date", "observation_datetime",
  "observation_type_concept_id", "observation_source_value", "observation_source_concept_id",
  "observation_period_start_date", "observation_period_end_date", "period_type_concept_id",
  "visit_concept_id", "visit_start_date", "visit_start_datetime",
  "visit_end_date", "visit_end_datetime", "visit_type_concept_id",
  "visit_source_value", "visit_source_concept_id",
  "death_date", "death_datetime", "death_type_concept_id", "cause_concept_id",
  "cause_source_value", "cause_source_concept_id",
  "specimen_concept_id", "specimen_type_concept_id", "specimen_date", "specimen_datetime",
  "specimen_source_value", "specimen_source_id",
  "note_date", "note_datetime", "note_type_concept_id", "note_text",
  "note_class_concept_id", "note_source_value",
  "drug_era_start_date", "drug_era_end_date", "drug_concept_id", "drug_exposure_count",
  "condition_era_start_date", "condition_era_end_date", "condition_concept_id", "condition_occurrence_count",
  "concept_name", "concept_code", "standard_concept", "valid_start_date", "valid_end_date",
  "invalid_reason",
  "relationship_concept_id", "concept_id_1", "concept_id_2",
  "ancestor_concept_id", "descendant_concept_id", "min_levels_of_separation", "max_levels_of_separation",
  "vocabulary_name", "vocabulary_reference", "vocabulary_version", "vocabulary_concept_id",
  "domain_name", "domain_concept_id",
  "concept_class_name", "concept_class_concept_id",
  "relationship_name", "is_hierarchical", "defines_ancestry", "reverse_relationship_id",
  "relationship_concept_id",
  "source_code", "source_concept_id", "source_vocabulary_id",
  "target_concept_id", "target_vocabulary_id",
  "cdm_source_name", "cdm_source_abbreviation", "cdm_holder", "source_description",
  "source_documentation_reference", "cdm_etl_reference", "source_release_date", "cdm_release_date",
  "cdm_version", "vocabulary_version",
  "care_site_name", "place_of_service_concept_id", "care_site_source_value",
  "place_of_service_source_value",
  "provider_name", "npi", "dea", "specialty_concept_id", "specialty_source_value",
  "specialty_source_concept_id",
  "address_1", "address_2", "city", "state", "zip", "county", "country_concept_id",
  "country_source_value", "latitude", "longitude",
  "payer_plan_period_start_date", "payer_plan_period_end_date",
  "payer_concept_id", "payer_source_value", "payer_source_concept_id",
  "plan_concept_id", "plan_source_value", "plan_source_concept_id",
  "sponsor_concept_id", "sponsor_source_value", "sponsor_source_concept_id",
  "family_source_value", "stop_reason_concept_id", "stop_reason_source_value",
  "stop_reason_source_concept_id",
  "cost_concept_id", "total_charge", "total_cost", "total_paid",
  "paid_by_payer", "paid_by_patient", "paid_patient_copay", "paid_patient_coinsurance",
  "paid_patient_deductible", "paid_by_primary", "paid_ingredient_cost", "paid_dispensing_fee",
  "revenue_code_concept_id", "revenue_code_source_value", "drg_concept_id", "drg_source_value",
  "currency_concept_id",
  // ETL internal
  "target_table", "source_table", "source_id", "target_id", "mapping_type",
  "source_type", "source_key", "omop_id",
  "maxId", "count", "value", "name", "type",
]);

/**
 * Validates and quotes an SQL identifier against the OMOP CDM whitelist.
 *
 * @param name - The raw identifier (table or column name)
 * @param type - Whether this is a "table" or "column" identifier
 * @returns The quoted identifier, e.g. `"person"`
 * @throws Error if the identifier is not in the whitelist
 */
export function sanitizeIdentifier(name: string, type: "table" | "column"): string {
  // 1. Reject anything with non-alphanumeric characters (fast path)
  if (!SAFE_IDENTIFIER_RE.test(name)) {
    throw new Error(`"${name}" is not a valid OMOP ${type} identifier`);
  }

  if (type === "table") {
    // Allow both "person" and "omop_person" forms
    const bare = name.replace(/^omop_/, "");
    if (!OMOP_TABLE_WHITELIST.has(name) && !OMOP_TABLE_WHITELIST.has(bare)) {
      throw new Error(`"${name}" is not a valid OMOP table identifier`);
    }
  } else {
    if (!OMOP_COLUMN_WHITELIST.has(name)) {
      throw new Error(`"${name}" is not a valid OMOP column identifier`);
    }
  }

  return `"${name}"`;
}
