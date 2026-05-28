# Milestone 5 PRD: Cohort Library Agentic Workflow Expansion

## 1. Problem Statement
Evidence Center already supports protocol upload, extraction, and study orchestration, but the Cohort Library remains mostly static and manually curated. Researchers still bridge protocol intent to executable cohorts with high cognitive overhead and low traceability.

Current gaps:
- Protocol extraction exists, but output is not normalized into cohort-authoring primitives.
- Code-list handling exists in adjacent OMOP flows, but not as a first-class cohort-authoring input pipeline.
- Cohort definitions are represented as UI cards, not governed, versioned, explainable execution artifacts.
- Feasibility checks are stage-level and broad, not cohort-draft specific with actionable diagnostics.

## 2. Objective
Build an agentic cohort authoring pipeline that turns protocol uploads plus code lists into transparent, feasibility-checked, versioned cohort definitions suitable for Evidence Center execution and governance.

## 3. Success Criteria
- 90% of uploaded protocol criteria are mapped into structured cohort-rule candidates without manual parsing.
- 95% of generated cohort rules include traceable provenance (source snippet + mapping lineage + confidence).
- Median time from protocol upload to first feasible cohort draft is reduced by 60%.
- 100% of published cohorts pass governance traceability checks (no orphan rule, no ungrounded code reference).

## 4. Scope
In scope:
- Protocol-intent extraction into cohort-rule candidates.
- Code-list ingestion, standardization, and confidence-aware mapping.
- Deterministic orchestration for classify/dispatch control-plane decisions.
- Reviewer checkpoints, versioning, semantic diffs, and feasibility prechecks.
- UI flow in Evidence Center Cohort Library for upload to publish lifecycle.

Out of scope:
- Full autonomous cohort execution against all enterprise datasets in Milestone 5.
- Replacing existing protocol engine authoring UX.
- End-to-end new statistical method generation.

## 5. User Personas
- Primary: Evidence researcher designing RWE studies under timeline pressure.
- Secondary: Clinical reviewer validating cohort logic quality.
- Governance: Operations lead or compliance reviewer confirming traceability and lock/amend policy compliance.

## 6. End-to-End Workflow (Target)
1. Upload protocol artifact and optional code-list bundles.
2. Extract structured intent (population, index date/event, inclusion/exclusion, washout, lookback, outcomes).
3. Ground codes to standard vocabularies (OMOP/Athena mapping loop).
4. Generate cohort rule draft with per-rule rationale and confidence.
5. Run feasibility precheck for size, attrition, and field availability.
6. Review and resolve uncertain mappings/rules.
7. Save draft version, compare diffs, and iterate.
8. Lock cohort specification for downstream evidence execution.

## 7. Product Requirements

### PR-1 Intake and Normalization
- Accept protocol uploads via existing protocol upload infrastructure.
- Accept code lists in CSV/JSON/text forms with schema validation and parser diagnostics.
- Produce normalized cohort-intent objects as durable artifacts.

### PR-2 Mapping and Grounding
- Use deterministic control flow for routing mapping tasks.
- Capture alternatives when concept grounding is ambiguous.
- Store mapping confidence and rationale as first-class fields.

### PR-3 Agentic Cohort Build
- Generate explicit inclusion/exclusion criteria with temporal logic blocks.
- Require rationale artifacts for every generated block.
- Support manual edits with provenance preserving who/why/when.

### PR-4 Feasibility
- Pre-execution checks for denominator viability and key-variable availability.
- Return machine-readable diagnostics with pass/warn/fail plus remediation hints.
- Persist feasibility snapshots tied to cohort version.

### PR-5 Governance and Lifecycle
- Version every cohort draft.
- Support semantic diff between versions.
- Enforce lock/amend workflow for post-lock changes.

### PR-6 Transparency and UX
- Stepper UX in Cohort Library: Upload, Extract, Map, Build, Feasibility, Publish.
- Explicit unresolved-issues panel (unmapped codes, uncertain rules, missing data).
- Reviewer-facing confidence and source trace views.

## 8. Technical Strategy
- Reuse existing `app/api/protocol/upload/route.ts` extraction and protocol persistence paths.
- Reuse OMOP/Athena mapping services (`lib/adapters/athena.ts`, `lib/adapters/omop/terminology-service.ts`) for concept grounding.
- Add Cohort Library domain contracts and repository for versioned cohort specs and feasibility snapshots.
- Implement deterministic graph routing for hot-path classify/dispatch to avoid timeout-heavy orchestration patterns.
- Keep deep/optional reasoning paths behind explicit toggles when needed.

## 9. Data and Artifact Contracts (Planned)
- `cohort_intent_artifact`
- `code_list_artifact`
- `mapping_resolution_artifact`
- `cohort_rule_draft_artifact`
- `cohort_feasibility_snapshot`
- `cohort_publish_record`

Each artifact must include:
- `id`, `studyId` or `cohortId`, `version`, `source`, `createdAt`
- `provenance` object with upstream references
- `status` and quality/confidence metadata

## 10. Risks and Mitigations
- Risk: Overly agentic flow adds latency and fragility.
  - Mitigation: deterministic control-plane nodes, bounded IO, strict timeouts, degraded-state signaling.
- Risk: Mapping ambiguity causes reviewer burden.
  - Mitigation: confidence thresholds, ranked alternatives, batch-approve tooling.
- Risk: Governance friction slows iteration.
  - Mitigation: draft vs lock modes with explicit amendment path only post-lock.

## 11. Milestone 5 Phase Plan
- Phase 15: Intake + semantic grounding.
- Phase 16: Agentic cohort builder + explainability.
- Phase 17: Feasibility prechecks + iteration loop.
- Phase 18: Governance hardening + rollout validation.

## 12. Open Decisions
- Canonical format for cohort temporal logic serialization.
- Minimum confidence threshold for auto-accept mapping.
- Required reviewer role for publish action.
- Whether feasibility snapshots should run against synthetic, sampled, or production shadow sources by default.

## 13. Initial Execution Slices
- Slice 1: Define cohort-intent schema and persist extracted protocol intent.
- Slice 2: Add code-list ingestion endpoint plus normalization and validation.
- Slice 3: Add mapping resolution store with confidence + alternatives.
- Slice 4: Build draft rule composer service and deterministic routing.
- Slice 5: Add feasibility precheck API and persistence.
- Slice 6: Ship Cohort Library workflow shell UI with unresolved-issues panel.
