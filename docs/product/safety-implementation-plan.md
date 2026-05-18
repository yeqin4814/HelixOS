# Safety Module Implementation Plan

## 1. Scope and Execution Note

This document began as the pre-implementation fallback plan for Safety. The milestone is now shipped. Treat this file as an implementation-history artifact that explains which Helix OS primitives were reused and how the delivered Safety workspace maps back to the earlier plan.

## 2. Recommendation Summary

Build Safety as a first-class module with its own route and domain model, but aggressively reuse Helix OS primitives that already exist for:

- literature discovery and evidence collection
- notebook-style evidence review and citation traceability
- audit logging and signed provenance
- role-gated API routes and persona-based entry
- queue and split-pane triage interaction patterns

The key architectural rule is simple: Safety should reuse the Evidence and Research Notebook substrate for evidence handling, while introducing a new PV-specific signal domain for ingestion versions, candidate signal scoring, review state, and reviewer exports.

## 3. Confirmed Synergies

### 3.1 Frontend Synergies

#### Research Notebook workspace shell

The strongest frontend reuse candidate is the existing notebook workspace:

- [app/notebook/page.tsx](../../app/notebook/page.tsx) already provides persona-gated entry, notebook selection, and tabbed workflows for discovery, review, and synthesis.
- [components/features/research-notebook/layout/ResearchWorkspace.tsx](../../components/features/research-notebook/layout/ResearchWorkspace.tsx) already gives Helix a left-navigation, center-workspace, right-assistant layout that matches the Safety PRD's single-screen evidence review requirement.
- [components/features/research-notebook/context/ResearchLayoutContext.tsx](../../components/features/research-notebook/context/ResearchLayoutContext.tsx) already persists column widths, active tab, and operator layout preferences.

That substrate ultimately shipped as a dedicated Safety shell with `Discovery`, `Review & Validate`, and `Reports`, plus a shared context bar and a toggled Safety Agent panel instead of notebook-style terminology.

#### Evidence-linked review and citation UX

The PRD's citation-first summary requirement maps well to the notebook synthesis UI:

- [components/features/research-notebook/synthesis/WikiSectionCard.tsx](../../components/features/research-notebook/synthesis/WikiSectionCard.tsx) already renders machine-generated sections with citation markers, verification state, and reasoning.
- [components/features/research-notebook/synthesis/CitationBadge.tsx](../../components/features/research-notebook/synthesis/CitationBadge.tsx) and [components/features/research-notebook/synthesis/ReferencePanel.tsx](../../components/features/research-notebook/synthesis/ReferencePanel.tsx) already support source-level drill-in for evidence provenance.
- [components/features/research-notebook/synthesis/VerificationBadge.tsx](../../components/features/research-notebook/synthesis/VerificationBadge.tsx) is a direct fit for distinguishing draft AI output, verified reviewer edits, disputed claims, and manual overrides.

Safety should reuse these components and patterns for AI-generated signal summaries, but the labels and semantics should shift from "research synthesis" to "signal evidence summary".

#### Discovery cards and collection flows

The literature-monitoring part of Safety can reuse the existing discovery card system:

- [components/features/research-notebook/discovery-cards/PubMedCard.tsx](../../components/features/research-notebook/discovery-cards/PubMedCard.tsx)
- [components/features/research-notebook/discovery-cards/ClinicalTrialsCard.tsx](../../components/features/research-notebook/discovery-cards/ClinicalTrialsCard.tsx)
- [components/features/research-notebook/discovery-cards/CochraneCard.tsx](../../components/features/research-notebook/discovery-cards/CochraneCard.tsx)

For the MVP, the PubMed card pattern is immediately reusable. ClinicalTrials and Cochrane support can remain adjacent capability, not core Safety scope.

#### Queue and split-pane triage patterns

The Safety PRD calls for queue review, assignment, and controlled state transitions. The closest existing UX pattern is the Triage Hub:

- [app/triage-hub/page.tsx](../../app/triage-hub/page.tsx) already uses a tabbed control surface, rollup metrics, and split-pane incident review.

Reuse that interaction model for:

- candidate signal queue
- selected signal detail panel
- review actions and status changes
- alerts and SLA-style monitoring for review backlog

#### Audit and governance UI patterns

- [components/features/governance/safety-dashboard.tsx](../../components/features/governance/safety-dashboard.tsx) is not the PV module, but it already demonstrates immutable activity feed presentation, reversible actions, and policy monitor side panels.
- [app/lineage/audit/page.tsx](../../app/lineage/audit/page.tsx) shows a simple export-oriented audit page pattern.

These patterns should inform the Safety audit history panel and export/readiness views.

### 3.2 Backend Synergies

#### Notebook persistence as the evidence container substrate

The strongest backend reuse candidate is the notebook service stack:

- [lib/services/research/notebook-service.ts](../../lib/services/research/notebook-service.ts)
- [lib/actions/research/native-notebook-actions.ts](../../lib/actions/research/native-notebook-actions.ts)

These already support:

- persistent evidence containers
- finding storage
- notes
- wiki-style synthesized sections
- graph relationships

Recommendation: do not force Safety signals into the current `ResearchNotebook` entity unchanged. Instead, introduce a `SafetySignalWorkspace` aggregate that reuses the same repository/service style and, where possible, the same underlying persistence conventions.

#### Literature retrieval and orchestration

- [app/api/protocol/discovery/search/route.ts](../../app/api/protocol/discovery/search/route.ts) already performs PubMed retrieval and normalization into UI-ready results.
- [lib/actions/research/synthesis-agent-actions.ts](../../lib/actions/research/synthesis-agent-actions.ts) already generates citation-linked machine-authored summaries and stores reasoning/confidence metadata.
- [packages/core/agents/src/evidence-orchestrator.ts](../../packages/core/agents/src/evidence-orchestrator.ts) defines the Evidence Agent boundary even though the orchestrator itself is still a stub.

This is enough to stand up v1 literature monitoring and draft summary generation without inventing a new LLM stack.

#### Audit trail and provenance

Safety's traceability requirements map well to the existing audit surfaces:

- [app/api/agents/semantic/audit/route.ts](../../app/api/agents/semantic/audit/route.ts)
- [packages/core/agents/src/semantic/audit-service.ts](../../packages/core/agents/src/semantic/audit-service.ts)
- [packages/core/agents/src/semantic/tools.ts](../../packages/core/agents/src/semantic/tools.ts)
- [lib/services/acim-service.ts](../../lib/services/acim-service.ts)
- [packages/core/db/src/bootstrap.ts](../../packages/core/db/src/bootstrap.ts)

These provide an initial basis for:

- immutable event logging
- decision signatures
- provenance hashes
- exportable audit retrieval

Recommendation: create a dedicated safety audit event stream instead of overloading EASL audit records with PV-specific workflow semantics.

#### Role-gated API routes

- [packages/core/auth/src/route-security.ts](../../packages/core/auth/src/route-security.ts) already provides `requireAuthenticated` and `requireRole` route guards.
- [packages/core/auth/src/auth-context.d.ts](../../packages/core/auth/src/auth-context.d.ts) shows the current persona model.

This is reusable infrastructure, but the Safety PRD requires role additions because the current role set does not yet include `reviewer` or `read_only`, and there is no PV-specific admin/reviewer persona split.

#### Marketplace-to-sandbox ingestion patterns

The PRD explicitly calls out selecting fit-for-purpose data from the agentic data marketplace into a sandbox. The product documentation already treats marketplace fulfillment and governance as first-class platform responsibilities, so Safety should consume that substrate rather than define its own data acquisition process.

The implementation consequence is that Safety needs a customer-approved data import contract, not a custom one-off uploader living outside the marketplace/governance path.

## 4. Capabilities Built New For Safety

The repo had reusable substrate, but these Safety-specific capabilities were still implemented as new workstreams during Milestone 3:

### 4.1 Domain Model Gap

New domain entities are required for at least:

- `SafetySourceImport`
- `SafetySourceVersion`
- `MonitoredProduct`
- `MonitoredEvent`
- `SignalDetectionRule`
- `CandidateSignal`
- `SignalReviewDecision`
- `SignalLiteratureLink`
- `SignalExportArtifact`

### 4.2 Signal Scoring Gap

There is no existing PV-grade disproportionality service. ROR/PRR/EBGM-style logic, de-duplication policy, version-aware refresh handling, and open-cycle duplicate suppression need to be implemented from scratch.

### 4.3 Role Model Gap

Current roles are limited to `admin`, `business_user`, `operations_lead`, `cdo`, `scientist`, and `medtech_user`.

Safety needs at minimum:

- `pv_admin`
- `pv_reviewer`
- `pv_read_only`

If the product team wants to avoid role explosion, these can be implemented first as scoped permissions under `scientist` plus feature flags, but the PRD's reviewer workflow argues for explicit PV roles.

### 4.4 Export Gap

The repo shows export-oriented UI affordances, but there is not yet a concrete Safety-ready PDF/DOCX export service with audit metadata packaging. This should be a dedicated backend service, not just a client-side download button.

### 4.5 Operational Import Gap

There is no verified FAERS ingestion pipeline in the current codebase. The MVP needs a real ingestion job framework with:

- import manifesting
- schema validation
- failed-run diagnostics
- version retention
- refresh-to-signal linkage

## 5. Proposed Module Placement

### Frontend

Delivered route:

- `app/safety/page.tsx`

Delivered feature folders:

- `components/features/safety/layout/`
- `components/features/safety/queue/`
- `components/features/safety/signal/`
- `components/features/safety/evidence/`
- `components/features/safety/audit/`
- `components/features/safety/agent/`
- `components/features/safety/discovery/`
- `components/features/safety/review/`
- `components/features/safety/reports/`

### Backend

Delivered service boundaries:

- `lib/services/safety/import-service.ts`
- `lib/services/safety/signal-detection-service.ts`
- `lib/services/safety/literature-service.ts`
- `lib/services/safety/ai-summary-service.ts`
- `lib/services/safety/export-service.ts`
- `lib/services/safety/audit-service.ts`
- `lib/services/safety/config-service.ts`

Delivered route boundaries:

- `app/api/safety/imports/route.ts`
- `app/api/safety/signals/route.ts`
- `app/api/safety/signals/[signalId]/route.ts`
- `app/api/safety/signals/[signalId]/transition/route.ts`
- `app/api/safety/signals/[signalId]/literature/route.ts`
- `app/api/safety/signals/[signalId]/literature/[literatureId]/route.ts`
- `app/api/safety/signals/[signalId]/summary-draft/route.ts`
- `app/api/safety/signals/[signalId]/export/route.ts`
- `app/api/safety/config/route.ts`
- `app/api/safety/audit/route.ts`
- `app/api/safety/diagnostics/route.ts`

## 6. Delivered Milestone Sequence

## Phase 0: Architecture Alignment and Domain Carving

Objective: establish the Safety bounded context and reuse contracts before UI buildout.

### Deliverables

- Safety domain model and schema proposal
- route placement at `/safety`
- explicit PV role strategy (`pv_admin`, `pv_reviewer`, `pv_read_only`)
- dedicated Safety persistence rather than overloading notebook tables

### Key Decisions

- Reuse notebook UI patterns, not notebook nouns
- reuse citation and audit primitives, not research-specific terminology
- introduce dedicated Safety services for imports, scoring, workflow, and exports

## Phase 1: Backend Foundation

Objective: make imports, source versioning, and candidate signal generation real.

### Build

- FAERS import manifest and version tables
- internal dataset import contract for pilot mode
- signal rule configuration model
- candidate signal generation service
- duplicate-open-signal suppression logic
- safety audit event writer

### Reuse

- auth guard patterns from [packages/core/auth/src/route-security.ts](../../packages/core/auth/src/route-security.ts)
- audit persistence conventions from [packages/core/db/src/bootstrap.ts](../../packages/core/db/src/bootstrap.ts)
- service/repository separation from [lib/services/research/notebook-service.ts](../../lib/services/research/notebook-service.ts)

## Phase 2: Literature and AI Evidence Layer

Objective: connect configured signal entities to literature retrieval and evidence-linked drafting.

### Build

- monitored literature queries for product/event combinations
- structured extraction pipeline for study type, population, outcome, and conclusion
- signal-level evidence attachment model
- draft summary generation per signal

### Reuse

- PubMed search normalization from [app/api/protocol/discovery/search/route.ts](../../app/api/protocol/discovery/search/route.ts)
- synthesis reasoning/citation patterns from [lib/actions/research/synthesis-agent-actions.ts](../../lib/actions/research/synthesis-agent-actions.ts)
- citation/reference UI from notebook synthesis components

## Phase 3: Frontend Safety Workspace

Objective: deliver the daily-review workflow.

### Build

- signal queue page with filters, counts, assignments, and backlog views
- queue-first detail workspace with evidence, literature triage, AI draft generation, reviewer notes, and audit history
- transition controls for `candidate`, `in_review`, `monitor`, `confirmed`, `closed`
- rationale capture on controlled transitions
- Phase 12 tab shell with `Discovery`, `Review & Validate`, `Reports`, and a persistent signal context bar

### Reuse

- split-pane/queue patterns from [app/triage-hub/page.tsx](../../app/triage-hub/page.tsx)
- layout shell from [components/features/research-notebook/layout/ResearchWorkspace.tsx](../../components/features/research-notebook/layout/ResearchWorkspace.tsx)
- provenance UI from [components/features/research-notebook/synthesis/WikiSectionCard.tsx](../../components/features/research-notebook/synthesis/WikiSectionCard.tsx)

## Phase 4: Exports, Administration, and Hardening

Objective: make the module pilot-ready for regulated review.

### Build

- config endpoints and pilot-readiness surfaces for monitored products, events, thresholds, and cadence
- reviewer-ready PDF/DOCX export service
- import/job failure diagnostics
- audit completeness checks for transition and export events
- metrics and launch-gate instrumentation

### Reuse

- persona guard patterns already used across app routes
- export/readiness presentation patterns from Dossier and Lineage pages
- audit retrieval surfaces from the semantic audit APIs

## 7. Suggested Vertical Slices

Implement Safety through thin slices that close a real user loop.

### Slice 1: Candidate Queue from FAERS Refresh

- ingest one FAERS batch
- compute one disproportionality rule set
- create candidate signals
- render queue with signal status and assignee

### Slice 2: Literature Support for One Signal

- run PubMed query for configured drug-event pair
- attach structured literature hits to a signal
- render evidence cards and source panel

### Slice 3: Reviewer Decision with Audit Trail

- open signal record
- capture rationale
- transition to `monitor` or `closed`
- persist immutable audit event

### Slice 4: Reviewer Export

- generate draft signal summary
- show citations and provenance
- export PDF/DOCX with version metadata and reviewer rationale

## 8. Risks and Design Warnings

### Do not overload Research Notebook terminology

Reusing the notebook substrate is correct. Reusing notebook language in the Safety UI is not. PV scientists need queue, signal, evidence, review, and decision terms, not notebook, section, and repository terms.

### Do not bury Safety inside Evidence Center navigation

The PRD is explicit that this is a narrow operational workspace. It should interoperate with Evidence Center, but it should not be visually subordinated to research workflows if daily queue review is the primary job.

### Do not use generic audit logs as the only provenance model

Safety needs domain-grade workflow history. The generic semantic audit trail is a useful substrate, but PV review events need their own typed event stream and export semantics.

### Do not defer role design too long

The PRD requires controlled transitions, auditable reviewer action, and read-only review. That becomes harder to retrofit if the UI and APIs launch under a broad `scientist` role.

## 9. Current Follow-On Focus

The implementation plan has been executed. The next useful work is post-milestone cleanup and the selection of the next Safety expansion slice.

Recommended follow-on artifacts:

1. Milestone audit and docs cleanup under `.planning/` and product docs.
2. A next-slice plan for notifications, queue productivity, or downstream system integration.
3. Future-phase UX validation notes for the Phase 12 Safety Agent shell.