# Implementation Plan: OMOP Conversion Engine Hardening

## Phase 1: Quality Infrastructure (The DQD Layer)
- [ ] Task 1.1: Create `lib/adapters/omop/quality-checker.ts`.
- [ ] Task 1.2: Implement `Plausibility` checks (range checks for measurements, date sanity).
- [ ] Task 1.3: Implement `Conformance` checks (standard concept validation, non-standard source mapping).
- [ ] Task 1.4: Integrate `quality-checker` into the `executeGoldTransformations` workflow.

## Phase 2: PICO Integration (Study Canvas Bridge)
- [ ] Task 2.1: Update `lib/actions/notebook-actions.ts` to support "Export to OMOP Cohort".
- [ ] Task 2.2: Create a mapping layer that converts PICO JSON (from Research Notes) into SQL `WHERE` clauses for OMOP tables.
- [ ] Task 2.3: Implement `persistCohortAction` to save these cohorts into the `omop_cohort` table.

## Phase 3: Advanced Mapping Hardening
- [ ] Task 3.1: Expand `TerminologyService` to handle multi-standard mapping (e.g., RxNorm + SNOMED).
- [ ] Task 3.2: Improve the `Arborist/HitL` loop with a "Conflict Resolution" UI in the Agent Lab.
- [ ] Task 3.3: Finalizing `omop_provenance` table and full-trace auditability.
