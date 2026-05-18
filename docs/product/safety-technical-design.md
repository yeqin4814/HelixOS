# Safety Technical Design

## 1. Purpose

This document now serves as the technical map for the shipped Safety MVP. Milestone 3 completed on 2026-05-06 with a dedicated `/safety` workspace, PV roles, signal-scoped literature monitoring, citation-backed AI drafting, reviewer exports, pilot diagnostics, and the Phase 12 tab shell.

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

Current UI shell:
- `components/features/safety/layout/SafetyTabWorkspace.tsx`
- `components/features/safety/discovery/DiscoveryTab.tsx`
- `components/features/safety/review/ReviewValidateTab.tsx`
- `components/features/safety/reports/ReportsTab.tsx`
- `components/features/safety/agent/SafetyAgentPanel.tsx`

### API routes

- `app/api/safety/imports/route.ts`
- `app/api/safety/config/route.ts`
- `app/api/safety/signals/route.ts`
- `app/api/safety/signals/[signalId]/route.ts`
- `app/api/safety/signals/[signalId]/transition/route.ts`
- `app/api/safety/signals/[signalId]/literature/route.ts`
- `app/api/safety/signals/[signalId]/literature/[literatureId]/route.ts`
- `app/api/safety/signals/[signalId]/summary-draft/route.ts`
- `app/api/safety/signals/[signalId]/export/route.ts`
- `app/api/safety/audit/route.ts`
- `app/api/safety/diagnostics/route.ts`

## 8. Frontend Architecture

## Primary workspace layout

Use a canvas-first tabbed shell with a persistent bottom command bar and an auxiliary right rail for signal detail, agent workflow, evidence, and audit context.

### Top-level tabs

- `Discovery`: combined signal and literature exploration
- `Review & Validate`: queue-first reviewer workflow
- `Reports`: citation-visible narrative drafting and exports

### Shell composition

- top hero/header layer that frames the current workflow zone and core KPIs
- left workflow sidebar in the standard multi-column shell
- center canvas for the active tab surface
- auxiliary right rail for selected-signal context and workflow support
- sticky bottom command bar as the primary free-form agent interaction surface

### Workflow home patterns inspired by Elicit

- keep `workflows` distinct from `tools`
  - workflows are guided, multi-step outcomes such as review, report, or landscape generation
  - tools are narrower utilities such as finding papers, chatting over sources, or structured extraction
- make recency first-class
  - the logged-in Elicit home surfaces recent projects prominently and uses them as the default way back into unfinished work
  - Safety should treat recent signals, recent drafts, and recent reviewer sessions as the real home state, not just static navigation
- keep longitudinal research surfaces nearby
  - library and alerts are visible at the logged-in shell level, not hidden as secondary admin functions
  - Safety should preserve this pattern through saved evidence sets, persisted signal work, and monitor-style follow-up surfaces

### Longitudinal workspace patterns inspired by Elicit Library and Alerts

- treat the evidence library as an operational workspace, not cold storage
  - the logged-in Elicit Library uses a table with sortable columns, filters, collections, tags, source-status markers, and direct row-level actions
  - Safety should evolve toward saved evidence sets and signal-linked collections that can launch review, extraction, or reporting workflows directly from stored material
- let stored material be workflow-launchable
  - Elicit exposes actions like `Start systematic review` and `Extract data` directly from library state
  - Safety should support the equivalent move from a saved signal evidence set into deeper review, extraction, memo drafting, or monitoring actions without forcing users back through a separate discovery entrypoint
- make organization visible and lightweight
  - collections, tags, and source-origin labels are first-class in Elicit's Library rather than buried metadata
  - Safety should support explicit evidence grouping, reviewer labels, and source provenance facets that remain visible in the main workspace
- frame alerts as continuity for existing work, not as a separate notification toy
  - Elicit positions alerts as both a launchpad and a landing pad for ongoing projects
  - Safety should adopt this model for monitored signals: once a reviewer reaches a meaningful checkpoint, they should be able to convert that work into a living monitoring stream
- preserve explainability in monitoring
  - Elicit's alerts framing emphasizes relevance scoring, included versus excluded results, and question-driven monitoring rather than noisy keyword spam
  - Safety monitoring should surface why a new paper, FAERS import, or external update matters to a signal and what was screened out
- accept entitlement-aware UX without hiding the model
  - in the logged-in session, Alerts was visible in the shell even when gated by plan limits, which teaches the product model before purchase
  - Safety can use the same pattern for future premium or admin-only monitoring capabilities: keep the concept visible, but gate execution or depth as needed

### Durable report patterns inspired by Elicit report pages

- treat reports as first-class artifacts, not as temporary renderings of the current panel state
  - the logged-in Elicit report opened as a named object with its own page, date, share action, and explicit `view only` framing
  - Safety reports should feel like durable reviewer artifacts with stable identity, timestamps, and clear ownership
- keep workflow lineage visible from inside the artifact
  - Elicit exposed report-adjacent stages such as `Paper sources`, `Abstract screening`, `Recommended abstracts`, `Extraction definition`, `Extraction results`, and `Research report`
  - Safety should expose the upstream path behind a memo or draft so reviewers can move from a finished narrative back to evidence selection, screening, extraction, and rationale
- make update and continuation actions local to the artifact
  - the live report page exposed `Create alert` and `Modify setup` alongside the report itself
  - Safety report or memo artifacts should support adjacent actions like start monitoring, revise evidence scope, regenerate draft, or reopen review from the artifact context
- use structured narrative sections rather than undifferentiated prose
  - the observed Elicit report surfaced a concise answer, then explicit sections such as `Abstract`, `Methods`, and `Results`, including embedded evidence tables
  - Safety should preserve this structure for reviewer-facing summaries: short conclusion first, then transparent methods, included evidence, findings tables, and safety interpretation
- keep citation-backed summaries close to the top
  - the Elicit report began with a compressed answer and immediately grounded it in structured evidence synthesis
  - Safety reports should front-load the key safety conclusion while keeping evidence traceability one interaction away

### Shared right rail

- `SignalDetailPanel` is the operational control surface for assignment, literature refresh, protected transitions, draft generation, and export triggers
- `SafetyAgentPanel` is an embedded workflow rail, not a floating chat sidebar
- `SignalEvidencePanel` keeps supporting evidence visible beside the active review task
- `SignalAuditPanel` and `AiAuditPanel` separate reviewer history from AI-originated history
- the right rail is signal-scoped: when no signal is selected, the agent collapses to ambient portfolio guidance rather than pretending to act on a case

### Bottom command bar

- the bottom bar is the primary Elicit-inspired interaction surface for free-form agent prompting
- quick-action pills launch common reviewer workflows such as literature search, evidence extraction, assessment drafting, and report narrative drafting
- the bar remains visible across tabs to keep agent interaction continuous without turning the workspace into a chat product
- command-bar prompts should remain evidence-seeking and workflow-oriented rather than open-ended conversational assistance
- the bar should support in-session iteration after results appear, not just initial prompting
- prompts should be treated as workflow refinements such as “compare side effects”, “build a table”, or “search deeper”, rather than as isolated chat messages

## 9. Literature and AI Layer

### Safety Agent Roles and Responsibilities

The Safety Agent is not a general-purpose chat assistant. It is a signal-scoped pharmacovigilance copilot embedded inside the reviewer workspace and constrained by the selected signal, attached evidence, reviewer role, and current tab.

UX framing:

- Elicit-inspired means the agent is presented as a workflow driver and structured research partner, not as a generic side-chat companion
- the UI should let reviewers watch the work, inspect intermediate steps, and accept or reject outcomes at meaningful checkpoints
- command entry, workflow stepper state, and tool-rendered cards should make agent progress legible without hiding the underlying evidence trail

Observed logged-in product behaviors worth carrying into Safety:

- workflow pages are titled deliverables, not anonymous chat threads
  - the live Elicit session opened into a named agent page with artifact and share affordances at the top level
- agent sessions begin with clarification when the question is underspecified
  - Elicit used a numbered disambiguation card plus a typed-response fallback before proceeding
- the work is visible as a program, not a black box
  - the session exposed `Ran analysis`, search counts, concrete search scopes, and `Sources considered` as first-class UI elements
- the first answer is a branch point, not the end state
  - after the initial synthesis, the page surfaced one-click follow-ups such as deeper comparison or side-effect analysis
- evidence verification is one click away from claims
  - the answer surface exposed cited-source drill-in and expanded to a source list with sorting, filtering, download, and save-to-library affordances
- iteration stays inside the same session container
  - a persistent input invited the user to update the analysis, ask about visible results, or explore a new direction without leaving the workflow

Core role definition:

- Workflow accelerator: reduce reviewer latency by turning signal context into the next concrete action.
- Evidence synthesizer: summarize attached evidence, extract structured findings, and surface gaps.
- Drafting assistant: generate citation-backed assessment text and reporting drafts for human review.
- Compliance-aware helper: keep provenance visible and keep AI-originated actions auditable.
- Decision support system: recommend what to inspect next, but never become the system of record for final regulatory judgment.

Responsibilities by workflow stage:

- Discovery:
  - search and refresh literature relevant to the monitored product-event pair
  - rank candidate evidence by likely relevance to the active safety question
  - extract key findings that may change signal confidence or review priority
  - highlight missing evidence, conflicting literature, and comparator patterns worth reviewer follow-up
- Review and Validate:
  - summarize the active signal in reviewer-safe language
  - generate citation-backed assessment drafts from attached signal evidence
  - propose evidence gaps, escalation points, and reviewer checkpoints before state transitions
  - support structured literature screening and evidence extraction while keeping the human reviewer in the loop
- Reports:
  - draft report-ready narratives from the accepted signal context
  - check citation completeness for substantive claims
  - help map internal reviewer conclusions into exportable regulator-facing narrative structure

Responsibilities across the full workspace:

- Maintain signal scoping:
  - all agent actions must remain tied to the active signal when one is selected
  - agent outputs should degrade to ambient guidance only when no signal is selected
- Preserve provenance:
  - every draft or extracted claim must remain traceable to source evidence or configured signal inputs
  - accepted assessment content must survive refresh and be recoverable from persisted signal state
- Respect reviewer authority:
  - the agent may draft, suggest, rank, and extract
  - the agent may not finalize signal transitions, override reviewer rationale, or silently mutate compliance-critical records
- Keep AI and human histories legible:
  - AI-originated work should remain distinguishable from human reviewer actions in the UI and audit surfaces
- Make the agent's work program legible:
  - expose the searches, filters, evidence sets, and sources considered behind a draft or recommendation
  - prefer visible workflow steps and expandable evidence blocks over opaque assistant prose

Non-responsibilities and hard boundaries:

- The agent does not approve or reject a safety signal autonomously.
- The agent does not transition a signal into `monitor`, `confirmed`, or `closed` without an explicit human action and rationale.
- The agent does not invent uncited evidence to complete a draft.
- The agent does not replace dedicated audit, export, or transition services.
- The agent does not act outside authenticated PV role boundaries.

Current implementation contract:

- `components/features/safety/agent/SafetyAgentPanel.tsx`
  - presents the embedded agent workflow surface, stepper, tool-rendered cards, and reviewer-guided actions.
- `components/features/safety/agent/use-safety-agent.ts`
  - defines tab-aware quick actions, ambient context, and free-form prompt submission.
- `components/features/safety/agent/SafetyCommandBar.tsx`
  - provides the sticky bottom command surface and quick workflow launchers inspired by Elicit's research input pattern.
- `components/features/safety/layout/SafetyTabWorkspace.tsx`
  - remains the controlling orchestration surface for persisted literature refresh, AI draft generation, accepted assessment state, and overall shell layout.

Current implemented agent-backed actions:

- trigger signal-scoped literature refresh from the agent rail
- trigger citation-backed AI draft generation from the agent rail
- accept agent-authored assessment text into persisted signal state
- surface agent guidance as tab-aware quick actions and free-form prompts
- expose an active-signal provenance summary with `Ran analysis`, search scope, source classes, and source-count context directly in the rail
- require a clarification checkpoint in the command bar before running underspecified portfolio scans, and block draft-generation actions until a concrete signal is selected
- launch one-click follow-up branches from the report artifact into the same command-bar workflow, so the first draft becomes a branching point instead of a dead end
- expose an `Analysis trace` block in the agent rail with concrete query text, applied filters, and per-step counts for the active signal context
- materialize structured branch artifacts in the report surface, such as comparison and citation-gap summaries, while still sending the deeper follow-up into the shared command-bar workflow
- persist structured branch artifacts through the signal notes envelope so comparison and citation-gap outputs survive refresh and rehydrate into the report surface
- expose saved branch artifacts in the evidence rail with actions that reopen them into the active agent workflow or jump back to the report artifact
- add reviewer-managed status and provenance to saved branch artifacts so they can be triaged in the evidence rail like other evidence-adjacent objects

Elicit-inspired behaviors not yet fully implemented in Safety:

- richer clarification checkpoints that support typed follow-up answers and feed the result back into the same live agent session, not just button-driven scope selection
- live tool-level provenance that streams backend-emitted query revisions, filter changes, and per-step counts as the agent runs instead of only the current derived trace block
- richer result-driven branches that turn saved artifacts into first-class evidence objects with deeper lifecycle handling, not just reviewer status, provenance, and workflow reuse
- richer source drill-ins attached directly to generated claims
- stronger artifact framing so drafts, tables, and summaries feel like durable workflow outputs rather than transient panel content
- deeper continuity between active review work, saved evidence collections, and long-lived monitoring or alert flows
- table-first saved evidence surfaces with direct workflow launch actions
- explainable monitoring views that distinguish newly relevant evidence from screened-out noise
- durable report pages with explicit workflow lineage and artifact-local continuation actions

Near-term responsibilities still to deepen:

- richer persisted AI audit events for assessment acceptance and agent tool usage
- stronger coupling between command-bar prompts and the same real workspace mutations used by the right rail
- more explicit distinction between draft generation, reviewer acceptance, and regulator-facing final narrative assembly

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

Current separation contract:
- `SignalAuditPanel` renders human-originated reviewer activity only.
- `AiAuditPanel` renders `source: ai` events separately and is intended for admin-capable PV personas.
- AI-generated narrative content remains citation-visible in the UI and exports.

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

Completed milestone slices:
1. Created Safety domain contracts, tables, and PV auth roles.
2. Implemented import, config, signal, transition, literature, export, diagnostics, and audit APIs.
3. Delivered the queue-first reviewer workspace and then evolved it into the Phase 12 tab shell.
4. Added signal-scoped literature monitoring and citation-backed AI summary drafts.
5. Added PDF/DOCX exports, pilot diagnostics, and separate AI audit visibility.

## 13. Open Decisions

- Whether `pv_read_only` should receive a limited UI surface or a read-only version of the full tab workspace.
- Whether the next milestone should add deeper notifications and queue automation before external system integrations.
- Whether future AI audit events should persist richer acceptance metadata for regulator-facing reporting.

## 14. Implementation Priorities

Prioritized UX and workflow slices derived from the Elicit research pass:

1. Visible analysis provenance
  - expose search scope, evidence counts, sources considered, and draft readiness directly inside the report and agent surfaces
  - avoid opaque draft cards that do not explain how the current state was assembled
2. Artifact-local continuation actions
  - let reviewers refresh a draft, reopen review, or transition into monitoring from the report artifact itself
  - keep continuation actions local to the artifact instead of forcing a full context switch back through the shell
3. Clarification checkpoints before expensive analysis
  - add structured disambiguation or scope confirmation when a signal question is materially underspecified
  - prefer numbered options plus typed fallback over dumping users into freeform prompting
4. Source drill-ins attached to claims
  - make cited evidence, screened literature, and extraction rows directly reachable from generated narrative sections
  - keep verification one interaction away from the claim being reviewed
5. Follow-up branches from current results
  - generate one-click next-step actions such as comparing side effects, building a table, or deepening a literature pass
  - treat the first answer as a branch point rather than the terminal output
6. Saved evidence workspace
  - introduce table-first saved evidence or signal collections with visible tags, provenance, and workflow launch actions
  - make stored material reusable across review, reporting, and monitoring
7. Explainable monitoring
  - design alert-style continuity for monitored signals with relevance rationale and screened-out noise visibility
  - keep monitoring tied to prior reviewer work rather than generic notification lists
