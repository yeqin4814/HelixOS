# Safety Technical Design

## 1. Purpose

This document translates the Safety PRD into an implementable Helix OS architecture. It focuses on the MVP Pharmacovigilance Signal Detection Workspace and defines how Safety should reuse existing Helix platform capabilities without inheriting research-specific terminology or workflows wholesale.

## 2. Design Principles

- Safety is a dedicated bounded context, not a light reskin of Research Notebook.
- Reuse existing Helix substrate for literature discovery, auditability, persona gating, and evidence traceability.
- Keep human review authoritative. AI can draft and extract, but it cannot finalize a state transition.
- Persist source versioning and workflow history as first-class domain records.
- Optimize for the PV scientist's queue-review loop before broader safety operations.

## 3. Reuse Strategy

### Frontend

Reuse these surfaces directly or by adaptation:

- `app/notebook/page.tsx`
  Purpose: persona-gated module entry and tabbed workbench orchestration.
- `components/features/research-notebook/layout/ResearchWorkspace.tsx`
  Purpose: left nav, center workspace, right context rail layout.
- `components/features/research-notebook/synthesis/WikiSectionCard.tsx`
  Purpose: machine-authored text with citations, reasoning, and verification state.
- `components/features/research-notebook/synthesis/ReferencePanel.tsx`
  Purpose: citation drill-in and evidence provenance side rail.
- `app/triage-hub/page.tsx`
  Purpose: queue-first split-pane triage interaction pattern.
- `components/features/governance/safety-dashboard.tsx`
  Purpose: audit-feed and policy-monitor presentation patterns.

### Backend

Reuse these surfaces directly or by adaptation:

- `app/api/protocol/discovery/search/route.ts`
  Purpose: PubMed retrieval and normalized literature result payloads.
- `lib/actions/research/synthesis-agent-actions.ts`
  Purpose: citation-linked draft generation, reasoning capture, confidence scoring.
- `lib/services/research/notebook-service.ts`
  Purpose: service and repository layering pattern for evidence-oriented persistence.
- `app/api/agents/semantic/audit/route.ts`
  Purpose: authenticated audit retrieval and append pattern.
- `packages/core/agents/src/semantic/audit-service.ts`
  Purpose: immutable audit event creation pattern.
- `packages/core/auth/src/route-security.ts`
  Purpose: route-level authenticated and role-gated access control.

## 4. Proposed Bounded Context

Safety should introduce a new domain package surface under the existing core-domain and core-db packages.

### Domain entities

Recommended core entities:

- `SafetySourceImport`
- `SafetySourceVersion`
- `MonitoredProduct`
- `MonitoredEvent`
- `SignalDetectionRule`
- `CandidateSignal`
- `SignalAssignment`
- `SignalReviewDecision`
- `SignalLiteratureEvidence`
- `SignalSummaryDraft`
- `SafetyAuditEvent`
- `SignalExportArtifact`

### Aggregate boundaries

- `CandidateSignal` is the primary aggregate root for reviewer workflows.
- `SafetySourceVersion` anchors data provenance and must be linked to every generated candidate signal.
- `SignalReviewDecision` is append-only and should not be modeled as an in-place mutable status note.

## 5. Data Model

## Core tables

Recommended MVP tables:

- `safety_source_imports`
- `safety_source_versions`
- `safety_monitored_products`
- `safety_monitored_events`
- `safety_detection_rules`
- `safety_candidate_signals`
- `safety_signal_assignments`
- `safety_signal_literature`
- `safety_signal_notes`
- `safety_signal_transitions`
- `safety_summary_drafts`
- `safety_audit_events`
- `safety_export_artifacts`

## Key invariants

- Every candidate signal references exactly one source version at creation time.
- Open duplicate signals for the same configured product and event pair are blocked unless a new review cycle is explicitly created.
- Transitions to `monitor`, `confirmed`, or `closed` require named actor plus rationale.
- AI-authored summary drafts must reference evidence IDs or citations.

## 6. Auth and Persona Model

Current Helix roles are insufficient for the Safety PRD. Add explicit PV roles in the auth layer and the shared API role model:

- `pv_admin`
- `pv_reviewer`
- `pv_read_only`

If product policy prefers fewer roles, the fallback is capability flags layered onto `scientist`, but the preferred technical design is explicit roles because route authorization, export permissions, and transition permissions differ materially.

## 7. Route Design

### App routes

- `app/safety/page.tsx`
- `app/safety/config/page.tsx`
- `app/safety/[signalId]/page.tsx`

### API routes

- `app/api/safety/imports/route.ts`
- `app/api/safety/config/route.ts`
- `app/api/safety/signals/route.ts`
- `app/api/safety/signals/[signalId]/route.ts`
- `app/api/safety/signals/[signalId]/transition/route.ts`
- `app/api/safety/literature/route.ts`
- `app/api/safety/exports/route.ts`
- `app/api/safety/audit/route.ts`

## 8. Frontend Architecture

## Primary workspace layout

Use a queue-first shell modeled after the notebook layout and triage hub pattern.

### Left rail

- saved filters
- reviewer queues
- monitored products
- recent imports

### Main pane

- signal queue table
- filter chips
- assignment and status indicators
- threshold or severity cues

### Right rail

- evidence summary
- citations and literature cards
- reviewer notes
- audit history
- state transition controls

## 9. Literature and AI Layer

### Retrieval

- Use the PubMed retrieval path already exposed in `app/api/protocol/discovery/search/route.ts` as the initial retrieval substrate.
- Normalize outputs into safety-specific evidence records, not notebook findings.

### Draft generation

- Reuse the prompt and persistence pattern from `lib/actions/research/synthesis-agent-actions.ts`.
- Safety summary output must be partitioned into:
  - machine-authored draft
  - reviewer-authored edits
  - evidence references
  - confidence and uncertainty metadata

## 10. Audit and Compliance Design

Use the existing semantic audit design as substrate, but record Safety events in a dedicated domain stream so they can be exported and filtered by signal, reviewer, and source version.

Recommended event types:

- `import_started`
- `import_completed`
- `import_failed`
- `candidate_signal_created`
- `signal_assigned`
- `signal_note_added`
- `signal_transition_requested`
- `signal_transition_completed`
- `summary_draft_generated`
- `export_generated`

## 11. Export Design

The MVP needs a server-side export service.

Output formats:

- PDF
- DOCX

Required sections:

- monitored product and event
- source version metadata
- disproportionality metrics
- selected literature citations
- reviewer rationale
- current state
- export timestamp
- traceability block

## 12. Implementation Sequence

1. Create Safety domain contracts, tables, and auth roles.
2. Implement import/config/signal APIs with audit hooks.
3. Deliver queue-first Safety workspace shell.
4. Add literature monitoring and AI summary drafts.
5. Add export pipeline and pilot hardening.

## 13. Open Decisions

- Whether internal pilot imports land in the same versioning model as FAERS or in a separate source adapter table.
- Whether `pv_read_only` can view raw evidence excerpts or only reviewer-approved summaries.
- Whether initial signal scoring ships with one metric family or multiple configurable measures.
