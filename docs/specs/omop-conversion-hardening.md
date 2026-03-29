# Specification: OMOP Conversion Engine Hardening & Expansion

## 1. Vision & Goals
The current OMOP Conversion module provides basic semantic grounding and schema mapping. To support production-grade RWE (Real-World Evidence) studies, we must harden the pipeline with automated quality controls, robust lineage, and direct integration with the Research Notebook's PICO findings.

**Target State:** A verifiable, "hallucination-proof" OMOP pipeline that automatically converts research insights into executable patient cohorts.

## 2. Core Functional Requirements

### 2.1 Autonomous Data Quality Dashboard (DQD)
Implement a lightweight, SQLite-integrated version of the OHDSI DQD based on the Kahn Framework.
- **Plausibility**: Check if physiological values (e.g., BMI, BP) are within clinically possible ranges.
- **Conformance**: Ensure all `concept_id`s in gold tables are standard and exist in the vocabulary layer.
- **Completeness**: Track NULL ratios for critical fields like `person_id`, `start_date`, and `concept_id`.

### 2.2 PICO-to-OMOP Cohort Bridge
Create a direct bridge between the **Research Notebook** PICO metadata and the **OMOP Gold Schema**.
- **Population**: Map PICO "P" to `omop_person` + `omop_condition_occurrence` filters.
- **Intervention/Comparator**: Map PICO "I/C" to `omop_drug_exposure` and `omop_procedure_occurrence` filters.
- **Outcome**: Map PICO "O" to `omop_measurement` or `omop_condition_occurrence` (with offset/washout support).

### 2.3 Hardened Mapping Oracle (Arborist v2)
- **Multi-Source Grounding**: Resolve mappings across RxNorm, NDC, ICD-10-CM, and SNOMED-CT simultaneously.
- **Conflict Resolution UI**: A dedicated view in the Agent Lab to handle ambiguous mappings (e.g., "Diabetes" mapping to Type 1 vs Type 2).
- **Lineage v2**: Record the full "Chain of Thought" rationale for every AI-driven mapping into the `concept_rationale` table.

## 3. Technical Constraints & Security
- **Data Locality**: All transformations must run within the secure Helix environment (SQLite/Turso).
- **Privacy**: Automated PHI "sniffing" in string fields before gold-tier persistence.
- **Auditability**: Every row in the gold tier MUST have a `source_lineage_id` linking back to the silver-tier staging row.

## 4. Success Metrics
- **Mapping Confidence**: >98% accuracy on standard clinical terminology.
- **Latency**: End-to-end conversion (Silver -> Gold) for 100k rows in < 1 minute.
- **Coverage**: 100% of PICO-mapped research notes must be convertible to executable OMOP cohorts.
