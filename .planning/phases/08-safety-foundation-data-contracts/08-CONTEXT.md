# Phase 8: Safety Foundation & Data Contracts - Context

**Gathered:** 2026-05-05
**Status:** Ready for planning
**Source:** Safety PRD, technical design, and implementation-plan synthesis

<domain>
## Phase Boundary

Establish the Safety bounded context inside Helix OS so later phases can build the real PV workflow on top of stable contracts. This phase delivers the new Safety route shell, shared domain and persistence contracts, PV role support, role-gated safety API scaffolding, and an immutable Safety audit event stream.

In scope:

- dedicated Safety domain entities and repository contracts
- DB schema for source imports, source versions, candidate signals, assignments, transitions, literature links, and export artifacts
- PV role additions and route gating
- safety API scaffolding for imports, config, signals, transitions, and audit
- queue-first Safety workspace shell wired to seeded or empty-state data

Out of scope:

- production FAERS ingestion
- disproportionality scoring engine
- literature extraction workflow
- reviewer export generation

</domain>

<decisions>
## Implementation Decisions

### Domain Boundary
- **D-01:** Safety is a dedicated bounded context. Reuse notebook and evidence patterns, but do not model Safety data as `ResearchNotebook` records.
- **D-02:** The primary aggregate root is `CandidateSignal`, linked to an immutable `SafetySourceVersion`.
- **D-03:** Workflow transitions are append-only audit records, not mutable freeform notes.

### Frontend Reuse
- **D-04:** The Safety workspace reuses the multi-pane shell pattern from `ResearchWorkspace` and the queue/detail interaction model from `Triage Hub`.
- **D-05:** The Safety route is a first-class route at `/safety`, not buried under Research Notebook navigation.
- **D-06:** Safety summaries must visibly separate machine-authored text from reviewer-authored text using the existing citation and verification UI patterns.

### Backend Reuse
- **D-07:** PubMed retrieval reuses the retrieval and normalization approach already present in `app/api/protocol/discovery/search/route.ts`.
- **D-08:** Safety draft summaries reuse the reasoning and confidence metadata pattern from `lib/actions/research/synthesis-agent-actions.ts`.
- **D-09:** Safety audit logging reuses the existing immutable audit substrate, but writes Safety-specific event types in a dedicated stream.

### Auth and Access
- **D-10:** Add explicit PV roles: `pv_admin`, `pv_reviewer`, and `pv_read_only`.
- **D-11:** Route authorization uses the existing `requireAuthenticated` and `requireRole` path rather than introducing a second auth system.

### Data Provenance
- **D-12:** Every candidate signal created in future phases must retain a direct link to the source version that produced it.
- **D-13:** Import manifests, failures, and configuration changes must be auditable from the start of the Safety module, even before scoring logic ships.

### Claude's Discretion
- exact component naming within `components/features/safety/`
- exact repository method names as long as they preserve the bounded context and provenance rules above

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Product and Design
- `docs/product/PRD.md` — Safety PRD source of truth
- `docs/product/safety-implementation-plan.md` — reuse map and phased implementation logic
- `docs/product/safety-technical-design.md` — proposed architecture and route/data model
- `docs/product/safety-vertical-slices.md` — phase-to-slice mapping

### Frontend Reuse
- `app/notebook/page.tsx` — existing persona-gated workbench entry
- `components/features/research-notebook/layout/ResearchWorkspace.tsx` — reusable multi-pane shell
- `components/features/research-notebook/synthesis/WikiSectionCard.tsx` — citation and verification rendering pattern
- `components/features/research-notebook/synthesis/ReferencePanel.tsx` — source-provenance side panel pattern
- `app/triage-hub/page.tsx` — queue-first split-pane triage UX

### Backend Reuse
- `app/api/protocol/discovery/search/route.ts` — PubMed retrieval path
- `lib/actions/research/synthesis-agent-actions.ts` — AI summary reasoning/citation pattern
- `lib/services/research/notebook-service.ts` — service/repository layering pattern
- `app/api/agents/semantic/audit/route.ts` — authenticated audit retrieval/append pattern
- `packages/core/agents/src/semantic/audit-service.ts` — immutable audit event creation pattern
- `packages/core/auth/src/auth-context.tsx` — current role model implementation
- `packages/core/auth/src/route-security.ts` — route-level auth gates
- `packages/core/api/src/types.ts` — shared role types consumed by route security

</canonical_refs>

<specifics>
## Specific Ideas

- New domain package surface should live under `packages/core/domain/src/safety/`.
- New repository should live under `packages/core/db/src/repositories/sql-safety-repository.ts`.
- The initial workspace can use seeded or empty-state data, but API contracts must be real and role-gated.

</specifics>

<deferred>
## Deferred Ideas

- FAERS scoring and duplicate suppression logic
- literature extraction and reviewer acceptance flow
- PDF/DOCX export generation
- incumbent system integrations such as Argus or Veeva

</deferred>
