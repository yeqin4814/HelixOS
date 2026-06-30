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
- **Milestone 6:** 🟡 0% (Data Contract Architecture — planned)
- **Milestone 7:** 🟡 0% (Foresight planning)
- **Milestone 9:** 🟡 0% (Enterprise Context Layer hardening — Atlan parity; planned)
- **Milestone 10:** 🟡 0% (Access Agent hardening — agentic parity; planned)
- **Milestone 11:** 🟡 0% (Architecture Drift Hardening — modularity, performance, tenancy seams)
- **Total Completion:** Recalibrating after Milestone 11 intake (4 milestones complete; 7 active planned milestones)

---

## Milestone 11: Architecture Drift Hardening
Goal: Close architecture drift against enterprise standards by enforcing tenancy/auth seams, standardizing observability and error contracts, reducing shallow module coupling, and adding CI conformance guardrails.

Primary execution artifact:
- [M11-ARCHITECTURE-DRIFT-HARDENING-SLICES.md](./milestones/M11-ARCHITECTURE-DRIFT-HARDENING-SLICES.md)

| Phase | Description | Status |
|-------|-------------|--------|
| **M11-1** | Tenant and auth seam enforcement | ⚪ Deferred |
| **M11-2** | Error + observability contract unification | 🟡 Current Priority |
| **M11-3** | Performance and dynamic-loading hardening | 🟡 Planned |
| **M11-4** | Marketplace and module seam cleanup | 🟡 Planned |
| **M11-5** | State ownership deepening and legacy-store retirement | 🟡 Planned |
| **M11-6** | Route resilience + scalability guardrails | 🟡 Planned |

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

---

## Milestone 6: Data Contract-Driven Architecture
Goal: Make every data request, strategy decision, and sourcing choice an executable, versionable, policy-compliant contract. Transform Data Needs → Strategy → Marketplace → Quality → Access into a deterministic, auditable decision engine, then add a bounded-action agentic layer that can draft, route, monitor, and execute low-risk actions under policy control.

**Status:** 🟡 Planned
**Estimated Duration:** 18 weeks (4.5 months; overlappable with parallel workstreams)
**Team:** Platform + Data Strategy + Quality + Governance + Access + Agent Systems
**Executive Sponsor:** [CDO / Data Leadership]

**Enhances Milestone 10 (Access Agent Hardening):** M6's StrategyDecisionContract and OutcomeContract will be directly consumed by M10's Provisioner (ACC-3) and Reviewer (ACC-4) agents, enabling:
- ACC-3 to validate every access grant against the approved contract (supply-side governance enforcement)
- ACC-4 to detect grant/contract drift and flag stale or non-compliant access for human review (continuous compliance monitoring via the ECL-4 heartbeat)

### Strategic Context
Current state: Data needs are loosely managed spreadsheets; strategies are narrative docs; compliance is checked retroactively.

Target state: Every data request flows through NeedContract → FitAssessmentContract → StrategyDecisionContract → OutcomeContract. Governance, quality, and compliance gates are **baked in** at each stage, while supervised agents draft contracts, prepare decisions, and auto-execute only low-risk access grants.

| Phase | Description | Duration | Status |
|-------|-------------|----------|--------|
| **19** | [Contract Schemas & Data Needs Integration](./milestones/M6-DATA-CONTRACT-ARCHITECTURE.md#phase-19-contract-schemas--data-needs-integration-weeks-1-3-90-day-sprint) | 3 weeks | 🟡 Planned |
| **20** | [Marketplace Capability Registry & Auto-Scoring](./milestones/M6-DATA-CONTRACT-ARCHITECTURE.md#phase-20-marketplace-capability-registry--auto-scoring-weeks-4-8) | 5 weeks | 🟡 Planned |
| **21** | [Strategy Decisions + Governance Gates](./milestones/M6-DATA-CONTRACT-ARCHITECTURE.md#phase-21-strategy-decisions--governance-gates-weeks-9-14) | 6 weeks | 🟡 Planned |
| **22** | [Outcome Tracking & Loop Closure](./milestones/M6-DATA-CONTRACT-ARCHITECTURE.md#phase-22-outcome-tracking--loop-closure-weeks-15-18) | 4 weeks | 🟡 Planned |

### Key Deliverables
- **Phase 19:** NeedContract intake form + agent drafting + approval policy profiles
- **Phase 20:** CapabilityContract registry (200+ assets), agent-assisted curation, auto-fit scoring (≥85% accuracy)
- **Phase 21:** StrategyDecisionContract approval, governance routing, low-risk access auto-execution
- **Phase 22:** OutcomeContract tracking, variance alerts, replayable agent actions, reuse recommendations

### Success Criteria
- ✅ 100% of data requests become testable contracts
- ✅ Policy pre-checks block 90%+ of compliance violations at intake
- ✅ Strategy recommendation engine achieves ≥85% forecast accuracy
- ✅ Governance gates enforce zero access grants without matching approved contract
- ✅ Outcome loop detects >90% of delivery slips with 2+ week lead time
- ✅ Portfolio dashboard shows real-time SLO health for all active contracts
- ✅ Low-risk access grants auto-execute only for de-identified, pre-approved, below-threshold requests with no policy exception
- ✅ All agent actions are replayable from immutable audit records

### Rollout Options
- **Option A (Fast):** Phases 19–21 only (12 weeks, MVP)
- **Option B (Recommended):** Phases 19–22 (18 weeks, full loop)
- **Option C (Parallel):** Stagger phases for parallel team execution

**Full Plan:** [M6-DATA-CONTRACT-ARCHITECTURE.md](./milestones/M6-DATA-CONTRACT-ARCHITECTURE.md)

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

---

## Milestone 9: Enterprise Context Layer Hardening (Atlan Parity)
Goal: Close the capability gaps that separate Helix OS from the "Enterprise Context Layer" (ECL) category leader (Atlan), so Helix can compete on the ECL feature checklist while owning the regulated-life-sciences narrative. Each phase converts a known gap into a shipped, demonstrable claim.

Source analysis: [docs/positioning/enterprise-context-layer.md](../docs/positioning/enterprise-context-layer.md) (§4 Gaps to close). Maturity baseline captured there; this milestone is the build-out.

Framing discipline: adopt Atlan's vocabulary (context layer, context graph, context-at-inference, cold-start / accuracy / drift) but lead with governance + verdict-boundary decision history + Fit-for-Purpose — the primitives Atlan does not own.

Dependency order: ECL-1 (MCP serving) is the highest-leverage gap — it directly contradicts Atlan's headline "serves agents via MCP" differentiator and unblocks ECL-2. ECL-2 depends on ECL-1's context contract; ECL-3 / ECL-4 / ECL-5 are independent and can run in parallel after ECL-1.

| Phase | Description | Closes gap | Priority | Status |
|-------|-------------|------------|----------|--------|
| **ECL-1** | MCP / A2A context-serving endpoint over EASL `SemanticModel` + policy applicability (serve context at inference time, not just stream to UI) | Property D — "serves agents via MCP" | 🔴 Highest | 🟡 Planned |
| **ECL-2** | Unified Context Graph — join `clinical-kg` + lineage + governance policy + immutable audit into one queryable graph view (context graph vs. knowledge graph) | Context Graph (fragmented today) | 🟠 High | 🟡 Planned |
| **ECL-3** | Catalog federation — wire one real OpenMetadata sync (replace the mocked ingestion); message "federate, don't replace" | Catalog federation (mocked today) | 🟠 High | 🟡 Planned |
| **ECL-4** | Scheduled agentic heartbeat — move governance/quality agents from on-demand to a heartbeat so context stays current (answers Atlan's context-drift story) | Context drift / always-current | 🟡 Medium | 🟡 Planned |
| **ECL-5** | Data contracts lifecycle — drafting, approval workflow, version control, SLA enforcement on `app/contracts` (currently domain-manifest only) | Data contracts lifecycle | 🟡 Medium | 🟡 Planned |
| **ECL-6** | Context Engineering Studio — first-class "version context like code" authoring/test/ship UX over semantic models | Context versioning studio | ⚪ Low | 🟡 Backlog |

### Phase ECL-1: MCP / A2A Context Serving
Goal: Expose Helix's governed context (EASL `SemanticModel` definitions + the deterministic policy-applicability verdict for a given asset/role) over a Model Context Protocol endpoint, so external agents reason from certified context at inference time. This is the single gap that most directly converts "future" (imports `@ai-sdk/mcp`, doesn't serve) into "live."

Verdict-boundary guarantee: the endpoint returns *certified* semantic models + *deterministic* policy verdicts — never model-improvised context. Decision history (who certified, when) travels with the payload (Atlan property B, which Helix already implements honestly).

Proposed slices (TDD):
- [ ] ECL-1-01 — MCP server scaffold + context-resource schema (`SemanticModel` + endorsement status + policy applicability)
- [ ] ECL-1-02 — read-only context-serving tool wired to EASL retrieval (no new scorer; reuse existing services)
- [ ] ECL-1-03 — auth + tenant-scoping on the endpoint; eval set proving an external agent gets the *governed* answer

### Phase ECL-2: Unified Context Graph
Goal: Join the four ingredients Helix already has — `lib/domain/clinical-kg.ts` (entities), `app/lineage` (provenance), governance ontology (policy), and `lib/domain/models/audit-event.ts` (decision traces) — into one queryable graph, so a context query returns meaning + lineage + policy + history together. Reuse `clinical-kg`; do not build a new KG.

### Phase ECL-3: Catalog Federation (OpenMetadata)
Goal: Replace the mocked OpenMetadata ingestion with one real bidirectional sync keyed on `asset_fqn`, proving the "federate, don't replace" message against a live external catalog.

### Phase ECL-4: Scheduled Agentic Heartbeat
Goal: Move governance + quality agents from on-demand invocation to a scheduled heartbeat (per [docs/loop-engineering.md](../docs/loop-engineering.md)) so context never goes stale — Helix's answer to Atlan's context-drift production problem. Findings triaged into a queue rather than fired on user request only.

### Phase ECL-5: Data Contracts Lifecycle
Goal: Promote `app/contracts` from a domain-manifest stub to a real lifecycle — collaborative drafting, automated approval workflow, version control, and SLA enforcement — matching governance-buyer expectations called out in [docs/PRD.md](../docs/PRD.md).

### Phase ECL-6: Context Engineering Studio (Backlog)
Goal: A first-class "version context like code" authoring surface over semantic models (bootstrap → test via golden questions → ship). Lower priority — semantic models are already DB-versioned; this is the UX layer. Deferred until ECL-1…ECL-5 land.

---

## Milestone 10: Access Agent Hardening (Agentic Parity)
Goal: Bring the **Access** platform agent up to the same agentic maturity as Quality and Data Council — a streaming launcher, a live SSE route, and real (non-stub) provisioning/review sub-agents — while preserving the deterministic verdict boundary it already has. Today Access has the cleanest deterministic core of the three (real risk-score gate + state machine + DB-backed `access_requests` + audit trail) but the thinnest agentic surface (no launcher, no streaming, Provisioner/Reviewer tools are mock).

**Dependency on Milestone 6 (Data Contract-Driven Architecture):** M6's contract framework (NeedContract → StrategyDecisionContract → OutcomeContract) will enhance Access Agent decision-making:
- **ACC-3 Provisioner** will validate access grants against approved StrategyDecisionContracts (only provision for contract-approved data paths)
- **ACC-4 Reviewer** will use OutcomeContracts to detect stale/non-compliant grants (continuous enforcement across the contract lifecycle)
- **ECL-4 heartbeat integration** (scheduled agentic heartbeat in M9) will enable the Reviewer to run continuously, ensuring access decisions stay aligned with contract evolution

Source analysis: this session's three-agent competitive review (Access vs Quality vs Data Council). Reference baseline files: [packages/core/agents/src/access/access-orchestrator.ts](../packages/core/agents/src/access/access-orchestrator.ts), [packages/core/agents/src/orchestration/access-graph.ts](../packages/core/agents/src/orchestration/access-graph.ts), [packages/core/agents/src/gatekeeper.ts](../packages/core/agents/src/gatekeeper.ts), [packages/core/agents/src/access/sub-agents.ts](../packages/core/agents/src/access/sub-agents.ts), [app/api/v1/access/route.ts](../app/api/v1/access/route.ts), [app/access_request/page.tsx](../app/access_request/page.tsx).

Verdict-boundary guarantee (must hold throughout): `gatekeeper.ts` risk scoring (≤40 approve / 41–70 review / >70 reject) and `AccessRequestEntity.applyDecision()` remain the sole grant/deny deciders. Sub-agents narrate + provision; they never improvise the verdict. Mirror the Quality / Data Council pattern exactly.

Reference patterns to copy: the Data Council streaming spine (`lib/agents/data-council/stream-contract.ts`, `data-council-client.ts`, `app/api/data-council/agent/route.ts`, the launcher `app/data-council/page.tsx`) and the Quality SSE route (`app/api/quality/agent/route.ts`).

| Phase | Description | Closes gap | Priority | Status |
|-------|-------------|------------|----------|--------|
| **ACC-1** | Access streaming spine — `processStream` adapter over the existing access orchestrator emitting the shared `DataCouncilStreamEvent`-style contract + an SSE route (`app/api/access/agent/route.ts`) | No streaming route | 🔴 Highest | 🟡 Planned |
| **ACC-2** | Access launcher — intent textarea + `?tool=` previews (request queue / risk board / review cycle), mirroring the `/data-council` launcher; agent panel renders the streamed run | No launcher / static UI | 🟠 High | 🟡 Planned |
| **ACC-3** | Real Provisioner — wire JIT grant provisioning to the live `access_requests` table + audit trail (replace mock `accessRequestTool` return values), gated on the deterministic approve verdict | Provisioner tool is mock | 🟠 High | 🟡 Planned |
| **ACC-4** | Real Reviewer — periodic access-grant review cycle that flags stale/over-privileged grants; surfaces a review worklist (pairs with the ECL-4 heartbeat) | Reviewer has no tools | 🟡 Medium | 🟡 Planned |
| **ACC-5** | Access milestone exit gate — UX audit (light+dark) + SOLID review (verdict-boundary integrity) + Ralph E2E on the new launcher, matching the Data Council bar | Parity verification | 🟡 Medium | 🟡 Planned |

**Dependency order:** ACC-1 (streaming spine) unblocks ACC-2 (launcher) and is the highest-leverage gap. ACC-3 and ACC-4 are independent and can run in parallel after ACC-1. ACC-4 composes with **ECL-4** (scheduled heartbeat) — the Reviewer is the natural first heartbeat consumer. ACC-5 runs last.

### Phase ACC-1: Access Streaming Spine
Goal: Wrap the existing hardened `access-orchestrator` / `access-graph` in a streaming adapter that emits phase → complete events (intake → classifying → evaluating → synthesizing → complete) and expose it at `app/api/access/agent/route.ts`, so an Access run is visible the way Quality and Data Council runs are. No new decision logic — the Gatekeeper risk score still decides.

Proposed slices (TDD): `processStream` adapter + family-neutral phase labels; SSE route + non-stream JSON fallback; tenant-scoping + audit-event emission on every streamed decision.

### Phase ACC-2: Access Launcher
Goal: Replace the static `app/access_request/page.tsx` audit table with an intent launcher (textarea + `+ Module` dropdown) whose `?tool=` previews surface the request queue, the risk board, and the review cycle, and whose agent chip opens the streamed Access agent. Copy the `/data-council` launcher shell.

### Phase ACC-3: Real Provisioner
Goal: Replace the Provisioner's mock `accessRequestTool` with real JIT provisioning against the `access_requests` table — on an approved verdict, transition the request, issue the grant, and write the audit event. Verdict boundary preserved: provisioning only fires when `gatekeeper` returned APPROVE.

**Integration with M6 (Data Contracts):** The Provisioner will validate each grant against the approved `StrategyDecisionContract` (ensuring the requested asset/role/term alignment matches the contract), write the grant with a reference to the contract version, and flag any grants for assets/pathways that have no approved contract (governance block). This ties M6's supply-side contracts directly to M10's access-control enforcement.

### Phase ACC-4: Real Reviewer
Goal: Give the Reviewer sub-agent real tools — a periodic review of active grants that flags stale or over-privileged access and produces a review worklist. Designed to be driven by the **ECL-4** scheduled heartbeat (its first consumer), turning Access from request-time-only into continuous.

**Integration with M6 (Data Contracts):** The Reviewer will consume the evolution of active `OutcomeContracts` (tracking actual data request outcomes and compliance) to identify grants where the real-world usage has diverged from the approved contract or where the contract lifecycle has changed (new restrictions, expiry approaching, policy tightened). Non-compliant or drift-flagged grants are surfaced to the review worklist for human validation, ensuring access decisions remain aligned with contract guarantees across time.

### Phase ACC-5: Access Milestone Exit Gate
Goal: Hold the new Access launcher to the same three-part exit gate Data Council passes — UX audit (theme-regression light+dark + guardrails), SOLID review (fresh `code-reviewer`, verdict-boundary integrity), and a Ralph E2E loop against a persistent dev server — plus the unit suite and `build:local:green`. See [docs/loop-engineering.md](../docs/loop-engineering.md) §5.


