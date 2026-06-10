# Project Roadmap - Research Notebook Expansion

## Milestone 1: Evidence Synthesis Hub (Hardening & Ingestion)
Goal: Stabilize "Territories" and implement PDF/Word ingestion.

| Phase | Description | Status |
|-------|-------------|--------|
| **1** | [Territory Hardening (SOLID Refactor)](./milestones/v1.1-phases/1-territory-hardening-solid-refactor) | ✅ Complete |
| **2** | [Ingestion Pipeline (Phase I: PDF/Word Extraction)](./phases/2-ingestion-pipeline-extraction) | ✅ Complete |
| **3** | [Native Persistence Upgrade (Territory Mobility)](./phases/3-native-persistence-upgrade) | ✅ Complete |
| **4** | [Synthesis Mission Intelligence (Validation)](./phases/4-synthesis-mission-intelligence) | ✅ Complete |

## Milestone 2: Enterprise Discovery & Scalable Scouts
Goal: Parallel scouting and data governance.

Status: ✅ **COMPLETE** (2026-05-08)
- Release baseline: `/api/health?slo=true` now exposes operator-readable latency budget status
- Validation: live `/notebook` screening + production verification browser suites passing

| Phase | Description | Status |
|-------|-------------|--------|
| **5** | [Scalable Scout Orchestration](./phases/05-scalable-scout-orchestration) | ✅ Complete |
| **6** | [Data Governance & Multi-Tenancy](./phases/6-data-governance) | ✅ Complete |
| **7** | [Production Release & Performance Audit](./phases/7-production-release) | ✅ Complete |


## Milestone 3: Safety Signal Workspace MVP
Goal: Launch a pharmacovigilance signal detection workspace by reusing Helix evidence, audit, and governance substrate while introducing a dedicated PV bounded context.

Status: ✅ **COMPLETE** (2026-05-08)
- Audit: 61/61 tests passing, zero blockers, production-ready
- Completion: Safety Signal Workspace MVP formally closed
- Cleanup: Phase planning archived, documentation reconciled

| Phase | Description | Status |
|-------|-------------|--------|
| **8** | [Safety Foundation & Data Contracts](./phases/08-safety-foundation-data-contracts) | ✅ Complete |
| **9** | [Candidate Signal Queue & Review Workflow](./phases/09-safety-signal-queue-review-workflow) | ✅ Complete |
| **10** | [Literature Monitoring & AI Traceability](./phases/10-safety-literature-monitoring-ai-traceability) | ✅ Complete |
| **11** | [Exports, Administration & Pilot Hardening](./phases/11-safety-exports-administration-pilot-hardening) | ✅ Complete |
| **12** | [Safety Agent & Tab-Based Workflow UI](./phases/12-safety-agent-workflow-ui) | ✅ Complete |

---

## 📈 Global Progress
- **Milestone 1:** ✅ 100% (Phases 1, 2, 3, 4 all complete)
- **Milestone 2:** ✅ 100% (Phases 5, 6, and 7 complete)
- **Milestone 3:** ✅ 100% (COMPLETE - 2026-05-08)
- **Milestone 4:** ✅ 100% (IC-01 through IC-04 complete)
- **Milestone 5:** 🟡 0% (Discovery kickoff)
- **Milestone 7:** 🟡 0% (Foresight planning)
- **Total Completion:** 67% (4 of 6 active milestones complete)

---

## Milestone 5: Cohort Library Agentic Workflow Expansion
Goal: Turn Evidence Center Cohort Library into a protocol-to-cohort decision system with transparent agentic generation, feasibility checks, and governed iteration.

| Phase | Description | Status |
|-------|-------------|--------|
| **15** | Intake + semantic grounding (protocol and code-list normalization) | 🟡 Planned |
| **16** | Agentic cohort builder + explainability artifacts | 🟡 Planned |
| **17** | Feasibility pre-checks + versioned iteration loop | 🟡 Planned |
| **18** | Governance hardening, validation, and rollout | 🟡 Planned |

### Phase 15: Cohort Library Intake + Semantic Grounding
Goal: Normalize protocol and code-list inputs into traceable cohort-intent and mapping artifacts that downstream cohort generation can trust.

| Plan | Description | Wave | Status |
|------|-------------|------|--------|
| [15-01](./phases/15-cohort-library-intake-semantic-grounding/15-01-PLAN.md) | Cohort intent contract and persistence from protocol extraction | 1 | 🟡 Proposed |
| [15-02](./phases/15-cohort-library-intake-semantic-grounding/15-02-PLAN.md) | Code-list ingestion and OMOP/Athena semantic grounding | 1 | 🟡 Proposed |
| [15-03](./phases/15-cohort-library-intake-semantic-grounding/15-03-PLAN.md) | API and Cohort Library workflow shell integration | 2 | 🟡 Proposed |


### Phase 7: Production Release & Performance Audit
**Status:** Complete
**Plans:** 1 plan

Plans:
- [x] 07-01-PLAN.md — add SLO-aware health baseline, refresh notebook release verification, and publish the performance baseline

Delivered:
- `lib/health.ts` — SLO-aware health output with target latency, worst latency, and failing checks
- `app/api/health/route.ts` — public `?slo=true` release baseline probe
- `docs/runbook.md` — operator documentation for the new SLO check and alert rule
- `tests/research-notebook-verification.test.ts` — live `/notebook` production verification suite
- `.planning/phases/7-production-release/PERFORMANCE-BASELINE.md` — recorded baseline and validation bundle


---

### Phase 5: Scalable Scout Orchestration
Goal: Add Semantic Scholar as a 4th named source, apply cross-source deduplication, and surface per-source attribution in the UI.

**Requirements:** [REQ-2.1.1, REQ-2.1.2, REQ-2.2.1, REQ-2.2.2, REQ-2.3.1, REQ-2.3.2]

| Plan | Description | Wave | Status |
|------|-------------|------|--------|
| [05-01](./phases/05-scalable-scout-orchestration/05-01-PLAN.md) | Semantic Scholar source + type extension + FindingCard.sources | 1 | ✅ Complete |
| [05-02](./phases/05-scalable-scout-orchestration/05-02-PLAN.md) | Cross-source deduplication utility (pure TDD) | 1 | ✅ Complete |
| [05-03](./phases/05-scalable-scout-orchestration/05-03-PLAN.md) | Wire Semantic Scholar + dedup into orchestrator + UI | 2 | ✅ Complete |

---

### Phase 8: Safety Foundation & Data Contracts
Goal: Establish the Safety bounded context, PV roles, audit foundations, and queue-first route shell without yet implementing the full signal workflow.

**Requirements:** [REQ-3.1.1, REQ-3.1.2, REQ-3.1.3, REQ-3.1.4, REQ-3.1.5, REQ-3.1.6]
**Plans:** 3 plans

Plans:
- [x] 08-01-PLAN.md — establish Safety domain contracts, persistence, and PV role support
- [x] 08-02-PLAN.md — add role-gated Safety API scaffolding for imports, config, signals, transitions, and audit
- [x] 08-03-PLAN.md — scaffold the /safety workspace with queue-first layout and provenance-ready side panels

### Phase 9: Candidate Signal Queue & Review Workflow
Goal: Move from foundation contracts to real FAERS-backed candidate queue creation, assignment, and controlled review transitions.

**Requirements:** [REQ-3.2.1, REQ-3.2.2, REQ-3.2.3, REQ-3.2.4]
**Context:** [09-CONTEXT.md](./phases/09-safety-signal-queue-review-workflow/09-CONTEXT.md)
**Plans:** 3 plans

Plans:
- [x] 09-01-PLAN.md — implement FAERS import execution, per-run source versions, and threshold-based candidate creation
- [x] 09-02-PLAN.md — enforce duplicate-open control, assignment rules, and real review-state transitions in the API layer
- [x] 09-03-PLAN.md — upgrade the queue-first Safety workspace with import summary feedback and reviewer quick actions

### Phase 10: Literature Monitoring & AI Traceability
Goal: Attach product/event literature monitoring and citation-linked AI summary drafting to signal review.

**Requirements:** [REQ-3.3.1, REQ-3.3.2, REQ-3.3.3, REQ-3.3.4]
**Context:** [10-CONTEXT.md](./phases/10-safety-literature-monitoring-ai-traceability/10-CONTEXT.md)
**Plans:** 3 plans

Plans:
- [x] 10-01-PLAN.md — attach PubMed/PMC literature monitoring and structured evidence persistence to selected Safety signals
- [x] 10-02-PLAN.md — add citation-backed AI summary drafting with explicit machine-vs-reviewer separation
- [x] 10-03-PLAN.md — wire literature triage and AI traceability into the queue-first Safety review UI

### Phase 11: Exports, Administration & Pilot Hardening
Goal: Make the Safety module exportable, administrable, diagnosable, and pilot-ready.

**Requirements:** [REQ-3.4.1, REQ-3.4.2, REQ-3.4.3, REQ-3.4.4]
**Context:** [11-CONTEXT.md](./phases/11-safety-exports-administration-pilot-hardening/11-CONTEXT.md)
**Plans:** 3 plans

Plans:
- [x] 11-01-PLAN.md — add selected-signal PDF and DOCX exports with durable artifact and audit coverage
- [x] 11-02-PLAN.md — harden admin configuration, persist cadence, and expose operator-readable diagnostics
- [x] 11-03-PLAN.md — wire export, admin, and diagnostics flows into the current Safety workspace

### Phase 12: Safety Agent & Tab-Based Workflow UI
Goal: Evolve the Safety module from a static dashboard into an AI-assisted, tab-based PV workflow platform. Introduce the Safety Agent with proactive ambient scanning, a structured action palette, and context-aware suggestions across a 3-tab workspace (Discovery / Review & Validate / Reports).

**Requirements:** [REQ-3.3.3, REQ-3.3.4] (extended AI traceability), [REQ-3.2.4] (review workflow UX)
**Depends on:** Phase 8, Phase 9, Phase 10, Phase 11
**Context:** [12-CONTEXT.md](./phases/12-safety-agent-workflow-ui/12-CONTEXT.md)
**Plans:** 3 plans

Plans:
- [x] 12-01-PLAN.md — build the tab shell, persistent context bar, and URL-backed workspace state
- [x] 12-02-PLAN.md — implement Discovery and Review & Validate with the shared Safety Agent right rail
- [x] 12-03-PLAN.md — add Reports, separate AI audit, and validate the complete 3-tab workflow

Post-completion hardening:
- [x] 2026-05-08 — removed mock-first Safety workspace bootstrapping on the live `/safety` route
- [x] 2026-05-08 — wired queue assignment, unassignment, and move-to-review actions to real Safety APIs
- [x] 2026-05-08 — removed the visible `Dev preview · mock data` affordance from the live review tab

---

## Milestone 4: Insight Center Expansion (Business & Clinical Development)
Goal: Expand Insight Center from static card surfaces into connected workflow environments with watchlists, evidence drill-in, comparison sets, decision memos, and the Clinical Development lifecycle model. Target: exceed Keiji.ai's clinical workflow depth with a human-in-the-loop, evidence-backed decision platform.

| Phase | Description | Status |
|-------|-------------|--------|
| **IC-01** | Shared substrate — types, filter-state, action-rail, shared hub | ✅ Complete |
| **IC-02** | Business zone — workflow rail, watchlists, comparison, brief composer | ✅ Complete |
| **IC-03** | Clinical Development — lifecycle shell (planning→reporting) | ✅ Complete |
| **IC-04** | Evidence drill-in, memo drawer, end-to-end validation | ✅ Complete |

### Phase IC-01: Insight Center Shared Substrate
**Status:** Complete
**Requirements:** [IC-SUB-01, IC-SUB-02, IC-SUB-03]

Delivered:
- `components/features/insight-center/shared/types.ts` — Signal, Watchlist, ComparisonSet, SavedView, DecisionMemo, EvidenceLink, InsightCenterViewState
- `components/features/insight-center/shared/filter-state.ts` — `reduceViewState` with persona-isolation invariant (switching persona resets workflow + watchlist)
- `components/features/insight-center/shared/action-rail.tsx` — shared Evidence + Memo action surface with AI-badge separation
- `components/features/insight-center/shared.tsx` — re-export hub for all downstream zone implementations
- Tests: types.test.ts, filter-state.test.ts, action-rail.test.tsx — all GREEN (0 diagnostics)

### Phase IC-02: Business Decision Zone Expansion
**Status:** Complete
**Requirements:** [IC-BIZ-01, IC-BIZ-02, IC-BIZ-03]
**Plans:** 1 plan

Plans:
- [x] 02-01-PLAN.md — Modularize the Business workspace and implement workflow, watchlist, comparison, and brief flows

Delivered:
- `components/features/insights/business-workspace.tsx` — business-zone workflow rail, watchlists, comparison set, and brief composer
- `app/insights/page.tsx` — zone-aware workspace composition for the live route
- `lib/insights/signals.ts` — added second business-facing signal so the comparison surface is real in the app
- `tests/insights-business-workspace.test.tsx` — focused workspace validation including cross-zone reselection coverage

### Phase IC-03: Clinical Development Lifecycle Expansion
**Status:** Complete
**Requirements:** [IC-CLIN-01, IC-CLIN-02, IC-CLIN-03]
**Plans:** 1 plan

Plans:
- [x] 03-01-PLAN.md — Replace lens-based navigation with lifecycle stages and stage-specific workflow modules

Delivered:
- `components/features/insights/clinical-workspace.tsx` — lifecycle shell spanning planning, startup, enrollment, interim readout, and reporting
- `app/insights/page.tsx` — clinical zone now renders the lifecycle workspace by default
- `tests/insights-clinical-workspace.test.tsx` — focused stage-switching and zone-reselection validation

### Phase IC-04: Evidence, Memo, And Validation Hardening
**Status:** Complete
**Requirements:** [IC-XFN-01, IC-XFN-02, IC-XFN-03]
**Plans:** 1 plan

Plans:
- [x] 04-01-PLAN.md — Add reusable evidence and memo surfaces, then validate end to end

Delivered:
- `components/features/insights/action-workbench.tsx` — reusable selected-signal evidence drill-in and memo drawer
- `app/insights/page.tsx` — selected signal now drives a persistent workbench with Evidence Center handoff
- `tests/insights-action-workbench.test.tsx` — focused evidence, memo, and handoff callback validation

---

## Milestone 7: Evidence Foresight (Progressive Disclosure + Generative UI)
Goal: Deliver a concise, agent-guided foresight workspace in Evidence Center where complex decision support unfolds progressively through user-agent interaction.

Execution note: M7 is now scaffold-locked to launcher-first layout unless explicit approval is given for structural UI changes.

Execution checklist (must be satisfied before marking any M7 slice complete):
- [ ] Scope lock confirmed: no new top-of-page chrome added to `/evidence-center/foresight` without explicit approval.
- [ ] Behavior + scaffold guard tests added first (red) for the slice.
- [ ] Structural edits applied in small atomic patches (no multi-region destructive patching).
- [ ] Route liveness verified after each structural edit (`GET /evidence-center/foresight` returns `200`).
- [ ] Focused unit tests pass for foresight scope.
- [ ] Focused E2E user flow passes for foresight scope.
- [ ] Type-check passes (`tsc --noEmit`).
- [ ] No lingering watch-mode test sessions before final verification run.

| Phase | Description | Status |
|-------|-------------|--------|
| **M7-1** | Launcher-first interaction behaviors and scaffold-protection gates | 🟡 Planned |
| **M7-2** | Signal Dashboard and scenario branch generation flow | 🟡 Planned |
| **M7-3** | Evidence memo drafting and counter-signal resolution | 🟡 Planned |
| **M7-4** | Publish gate, prediction ledger, and calibration roundtable | 🟡 Planned |

Plans:
- [ ] [M7-FORESIGHT-PROGRESSIVE-DISCLOSURE-PLAN.md](./milestones/M7-FORESIGHT-PROGRESSIVE-DISCLOSURE-PLAN.md) — screen-level progressive disclosure contract, stage flow, and acceptance criteria
