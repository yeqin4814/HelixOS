/**
 * OMOP v5.4 Schema Metadata (Reference)
 * Standard metadata with "User Guidance" descriptions to feed the RAG discovery pipeline.
 */
export const OMOP_SCHEMA_METADATA = [
  {
    table: "PERSON",
    description: "Contains data that uniquely identifies each person in a source database.",
    guidance: "Use this table for all demographic queries (age, gender, race, ethnicity). Every patient must have a entry here.",
    columns: [
      { name: "person_id", description: "Unique identifier for each person.", guidance: "Primary key. All clinical tables join here." },
      { name: "gender_concept_id", description: "Standardized concept for gender.", guidance: "Use 8507 for male, 8532 for female." },
      { name: "year_of_birth", description: "The year the person was born.", guidance: "Used to calculate approximate age." }
    ]
  },
  {
    table: "CONDITION_OCCURRENCE",
    description: "Contains clinical statements about a condition/diagnosis (ICD-10, SNOMED).",
    guidance: "Primary source for identifying disease cohorts (e.g., Diabetes, Hypertension).",
    columns: [
      { name: "condition_concept_id", description: "Standardized concept for the diagnosis.", guidance: "Concept IDs from SNOMED-CT or ICD-10-CM." },
      { name: "condition_start_date", description: "The date when the condition was first recorded.", guidance: "Use to find 'incidence' or 'prevalence' start points." },
      { name: "condition_type_concept_id", description: "Provenance of the diagnosis (e.g., EHR symptom, death certificate).", guidance: "Helps distinguish primary from secondary diagnoses." }
    ]
  },
  {
    table: "DRUG_EXPOSURE",
    description: "Contains data about medications prescribed or administered (RxNorm).",
    guidance: "Use for medication utilization, adherence, and drug-safety studies.",
    columns: [
      { name: "drug_concept_id", description: "Standardized concept for the drug (RxNorm).", guidance: "Covers generic ingredients and clinical drugs." },
      { name: "drug_exposure_start_date", description: "Start date of the medication.", guidance: "Used for survival analysis of treatment effects." },
      { name: "quantity", description: "Number of units of the drug dispensed.", guidance: "Useful for calculating dosage intensity." }
    ]
  },
  {
    table: "MEASUREMENT",
    description: "Contains structured data from laboratory tests and vital signs (LOINC).",
    guidance: "Crucial for identifying clinical baseline markers (e.g. HbA1c levels, SBP).",
    columns: [
      { name: "measurement_concept_id", description: "Standardized concept for the test (LOINC).", guidance: "E.g. 3004410 for HbA1c." },
      { name: "value_as_number", description: "The numeric result of the measurement.", guidance: "Compare this to 'range_low' and 'range_high' for normal/abnormal flags." },
      { name: "unit_concept_id", description: "Concept representing the unit of measure.", guidance: "E.g. mg/dL, mmol/L." }
    ]
  },
  {
    table: "PROCEDURE_OCCURRENCE",
    description: "Contains records of medical procedures or operations (CPT-4, SNOMED).",
    guidance: "Use to track surgical interventions or diagnostic procedures.",
    columns: [
      { name: "procedure_concept_id", description: "Standardized concept for the procedure.", guidance: "Uses CPT-4, HCPCS, or SNOMED hierarchies." },
      { name: "procedure_date", description: "The date the procedure was performed.", guidance: "Core temporal anchor for surgical cohorts." }
    ]
  },
  {
    table: "VARIANT_OCCURRENCE",
    description: "Contains records of specific variants identified in a patient's sample (alleles).",
    guidance: "Core table for genomic research. Use for vcf, hgvs, or rsID mapping. Includes allele frequency and depth.",
    columns: [
      { name: "variant_occurrence_id", description: "Unique identifier for the variant occurrence.", guidance: "Primary key for genomic findings." },
      { name: "rs_id", description: "The Reference SNP cluster ID.", guidance: "Standard ID from dbSNP (e.g. rs123)." },
      { name: "hgvs_c", description: "HGVS coding DNA nomenclature.", guidance: "E.g. c.123A>G." },
      { name: "variant_allele_frequency", description: "The frequency of the variant allele.", guidance: "Used to distinguish homozygous vs heterozygous." }
    ]
  },
  {
    table: "VARIANT_ANNOTATION",
    description: "Contains clinical interpretations and functional findings for identified variants.",
    guidance: "Use for pathogenicity classifications (Likely Pathogenic, Benign) and clinical significance.",
    columns: [
      { name: "variant_annotation_id", description: "Unique identifier for the annotation.", guidance: "Links back to VARIANT_OCCURRENCE." },
      { name: "variant_origin", description: "The origin of the variant (Somatic vs Germline).", guidance: "Crucial for cancer vs rare disease research." },
      { name: "variant_pathogeny", description: "The clinical pathogenicity of the variant.", guidance: "Follows ACMG guidelines (Pathogenic, Benign, VUS)." }
    ]
  }
];
