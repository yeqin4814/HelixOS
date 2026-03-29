# 🛡️ Helix OS: Evidence Center & OMOP Hardening Plan

This plan outlines the next phase of development for the Evidence Synthesis Hub and the OMOP Conversion module, integrating state-of-the-art patterns from `clinical-ai/omop-etl`, `pyomop`, and OHDSI best practices.

## Phase 1: Evidence Center UI Hardening (Immediate)

### 1.1 Resolution of Runtime Inconsistencies ✅
- [x] **Cleanup**: Remove redundant `components/domain/evidence-center/research-notebook-view.tsx`.
- [x] **Namespace Fix**: Ensure `components/domain/evidence-center/notebook/index.tsx` is the sole entry point.
- [x] **State Lifecycle**: Fix `ReferenceError: setShowCreateDialog is not defined` by reconciling the `useNotebook` hook with the view component props.
- [x] **Modals**: Connect `CreateNoteModal` to actual state (title/content) to enable functional manual entries.

### 1.2 Search Latency Optimization ✅
- [x] **Parallel Search Strategy**: Implement async isolation in `searchNotebookAction` to ensure local search result delivery isn't blocked by slow external discovery (PubMed/ClinicalTrials).
- [x] **Result Limiting**: Cap external discovery results at 12-15 items to prevent DOM bloating and improve initial render time.
- [x] **Resilience**: Added fallback providers for discovery mode when external APIs are non-responsive.

## Phase 2: OMOP Conversion "Hardening" (HLDE v2)

### 2.1 Declarative Staging Engine (HTDE+)
- [x] **Phase 2.1: Three-Stage Pipeline** (Refined to 4-Stage: Landing, Trans, Std, Valid)
- [x] **Phase 2.2: Clinical Integrity Framework (CIF)**
    - [x] 2.2.1: Automated DQD Integration (Data Quality Dashboard)
    - [x] 2.2.2: Traceability Engine (source_lineage_id auto-injection)
- [ ] 2.2.3: Pre-flight Schema Validation
- **Structured Manifests**: Migrate from raw JSON mappings to a more readable column-level mapping format (JSON/YAML) inspired by `clinical-ai/omop-etl`.
- **Referential Integrity Cache**: Enhance the `omop_id_mapping` logic to handle complex N-to-1 patient/visit relationships with stable GUID generation.

## Phase 3: Agentic Discovery Expansion

### 3.1 Pythonic/MCP Integration
- **PyOMOP Bridge**: Evaluate the `dermatologist/pyomop` MCP server for direct integration into the Platform Agent registry. This will allow specialized "Clinical Data Scientists" agents to query the OMOP database using natural language.
- **FHIR Support**: Implement NDJSON ingestion for FHIR-to-OMOP workflows within the Evidence Study lifecycle.

### 3.2 Gold-Standard Benchmarking
- **Eunomia Pilot**: Execute the Synthea-to-OMOP conversion using the Eunomia dataset.
- **Ref-Validation**: Compare the Helix output against the OHDSI gold standard to calculate semantic drift and mapping accuracy.

## Next Steps
1. **Pilot Run**: Execute `test_omop_id_mapping_node.ts` with the new de-duplication logic.
2. **HTDE Update**: Refactor `declarative-engine.ts` to support the three-stage pipeline.
3. **Registry Update**: Register the new `NotebookAgent` capabilities in the Nexus provider.

> [!IMPORTANT]
> Always verify the integrity of the `omop_id_mapping` table after large batch loads to ensure no collision has occurred during stable ID generation.
