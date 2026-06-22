# Milestone 8: Quality Center Holistic Redesign + Launcher Implementation Plan

Status: Planned (revised after independent eng-review)
Owner Surface: Quality Center
Primary Route: /quality
Reference Pattern: /command-center (governance launcher, commit 762297f1)
Related Pattern: M7 Foresight Progressive-Disclosure Plan (UX rules + corrective guardrails)

## 1. Outcome

Refactor `/quality` from a flat dashboard into a launcher-first, progressive-disclosure, generative-UI workspace backed by a **holistic, two-tier data-quality model**. The module must answer a quality-accountable leader's standing questions by default, and let any user move from intrinsic measurement → fit-for-purpose assessment → remediation/certification with minimal cognitive load.

Two deliverables, intertwined:
1. **Holistic quality model** — a complete, two-tier ontology (intrinsic dataset dimensions + use-case fitness) that replaces today's overlapping partial models.
2. **Launcher + generative UI** — mirror the command-center pattern (ChatGPT-style intent textarea, `+ Module` dropdown, agent chip, progressive tool previews, streaming turn cards), grounded in the quality model.

## 2. Why (Code Review Findings)

The current quality center carries two partial, overlapping models that must be reconciled, not duplicated:

- **Intrinsic rules (two distinct representations).** `components/features/quality-rule-list.tsx` uses a `"Completeness" | "Validity" | "Accuracy" | "Timeliness"` string union; `components/features/semantic/data-quality-dashboard.tsx` uses a separate UPPERCASE enum config (`COMPLETENESS/VALIDITY/ACCURACY/TIMELINESS`). These are NOT the same model — reconciling to 9 dimensions touches both representations.
- **Fit-for-purpose** — `packages/core/agents/src/agentic-dqm` with `AssessmentResult.dimensionScores: { timeliness, completeness, bias, granularity }` and `calculateFitScore(riskLevel) → { score, verdict }` in `lib/domain/quality/fit-score-service.ts` (thresholds: High→{45,UNFIT}, Medium→{75,CONDITIONAL}, Low→{92,FIT}). It is **risk-level-driven**, not dimension-aggregated, and mixes intrinsic dims (timeliness/completeness) with fit dims (granularity/bias).

Findings:
- **F1 — No progressive disclosure (High).** `app/quality/page.tsx` (46 lines) renders KPI header + 3-col grid + model trust + asset table all at once. Violates the M7 one-viewport / one-primary-action contract.
- **F2 — Agent is non-streaming (High).** `lib/actions/quality-actions.ts` exposes a blocking `chatWithQualityAgent` server action. Command-center streams phases via SSE (`useGovernanceStream` + `app/api/command-center/governance/route.ts`). Generative/progressive UI is absent.
- **F3 — Component namespace mismatch (Medium).** Quality dashboard components live under `components/features/command-center/quality-center/*` — misleading now that quality is its own route.
- **F4 — Two competing agent chat UIs (Medium).** `QualityAgentChat` (sidebar) and the full `SubAgentPanel` on `/quality/agents` duplicate agent surfaces.
- **F5 — No intent routing or pulse (Medium).** No `useIntentSuggestion` / `useCommandCenterPulse` analogs for quality.
- **F6 — Model conflation (High).** The two quality models share `timeliness`/`completeness` but neither is complete, and fit concepts (`granularity`, `bias`) leak into the intrinsic layer.

### 2.1 Verified consumer inventory (Phase 0 blast radius)

Every by-name reader of `dimensionScores` (verified). Moving `bias`/`granularity` breaks ALL of these at compile time simultaneously:
- `components/features/agentic-dqm/dimension-metrics.tsx` — destructures `.timeliness/.completeness/.bias/.granularity` by name.
- `components/features/agentic-dqm/confidence-scorecard.tsx` — reads `assessment.dimensionScores`, passes whole object to `DimensionMetrics`.
- `components/features/agentic-dqm/selection-assistant.tsx` — reads all four (with `|| 85`-style literal fallbacks).
- `components/features/agentic-dqm/dimension-metrics.test.tsx` — existing test pins the four keys.
- `app/quality/fit-assessment/page.tsx` — hardcoded `dimensionScores` mock literal.
- `components/features/marketplace/comparison-grid.tsx`, `components/features/quality-rule-list.tsx` (NOTE: at `components/features/`, NOT under `quality/`), `components/features/semantic/data-quality-dashboard.tsx`.

**Data-source reality (critical):** none of these scores are computed from a real dataset today — all are hardcoded mock literals or `|| <fallback>` defaults (`agentic-dqm/mocks.ts`). There is no producer. See §8 Phase 0 scope decision.

## 3. The Holistic Quality Model (Two-Tier Ontology)

Core principle: **intrinsic quality is absolute and dataset-scoped; fitness is relative and use-case-scoped.** A dataset has ONE intrinsic profile but MANY fitness verdicts — one per use case it is evaluated against.

### 3.1 Tier 1 — Intrinsic Dataset Quality (9 dimensions, absolute)

Each dimension is objectively measurable from the dataset alone, scored 0–100 (reuse branded `Score`).

| Dimension | Question | Primary signal | Example metric |
|---|---|---|---|
| Completeness | Are required fields/records present? | Null-rate scan, expected-vs-actual counts | % non-null on critical columns |
| Accuracy | Do values reflect reality? | Gold-source reconciliation, range checks | % matching authoritative source |
| Validity | Do values conform to format/domain rules? | Schema + vocabulary (OMOP concept) validation | % conforming to value set |
| Uniqueness | Are there duplicates/over-counting? | PK + fuzzy dedup (ties to FAERS dedup pattern) | duplicate record rate |
| Consistency | Do related values agree across tables/time? | Cross-field & cross-source invariants | % rows passing invariants |
| Timeliness | Is data current and on schedule? | Ingestion lag, data-as-of vs now | median freshness lag |
| Traceability | Can each value be traced to source/transform? | Lineage graph coverage (ties to `/lineage`) | % columns with lineage |
| Clarity | Is it understandable — labeled, documented, semantically grounded? | Metadata/semantic-layer coverage | % fields with definition + owner |
| Availability | Accessible when needed, within SLA/entitlement? | Uptime, access-grant latency, contract status | % SLA windows met |

**Roll-up:** Intrinsic Quality Index = weighted aggregate; weights configurable per data domain (EHR/claims/CRM weight Timeliness/Traceability differently). New pure service `lib/domain/quality/intrinsic-quality-service.ts` → `calculateIntrinsicIndex(dimensionScores, domainWeights)`.

### 3.2 Tier 2 — Fit-for-Purpose (use-case-level, relative)

Computed only when a dataset is paired with a use case (study, submission, cohort).

| Fit factor | Evaluates | Depends on |
|---|---|---|
| Critical Data Element (CDE) coverage | Are the columns THIS use case declares critical present and high-quality? | use-case CDE list × Tier-1 Completeness/Validity on those columns |
| Longitudinal coverage | Sufficient follow-up window & observation density? | timestamp span, per-subject record density (ties to evidence-center SPIFD/follow-up) |
| Granularity match | Right resolution (patient vs encounter vs claim line; daily vs monthly)? | declared required grain × dataset grain |
| Regulatory expectation | Meets the governing frame (FDA RWE, EMA, internal SOP)? | regulatory profile → minimum thresholds + mandatory traceability/audit |

**Verdict logic (replaces risk-level ternary):** Fitness = f(CDE coverage, longitudinal adequacy, granularity match, regulatory gates). Regulatory expectation is a **deterministic hard gate** — any unmet mandatory requirement forces `UNFIT` regardless of score (mirrors M7 "publication gates remain deterministic"). Keep `FIT / CONDITIONAL / UNFIT` for back-compat with `score-circle`, `confidence-scorecard`, marketplace compare.

**Decisive insight the UI must make legible:** a dataset can score 92 Intrinsic Index yet be UNFIT (e.g. excellent EHR lacking the 5-year follow-up a survival endpoint requires). Intrinsic ≠ fit.

```mermaid
graph TD
    subgraph T1["Tier 1 — Intrinsic (dataset, absolute)"]
        D1[Completeness] & D2[Accuracy] & D3[Validity]
        D4[Uniqueness] & D5[Consistency] & D6[Timeliness]
        D7[Traceability] & D8[Clarity] & D9[Availability]
    end
    UC["Use Case Context<br/>CDEs · regulatory frame · required grain · follow-up window"]
    T1 -->|"feeds, not determines"| FIT
    UC --> FIT
    subgraph T2["Tier 2 — Fit-for-Purpose (use case, relative)"]
        FIT["Verdict: FIT / CONDITIONAL / UNFIT"]
        F1[CDE coverage] --> FIT
        F2[Longitudinal coverage] --> FIT
        F3[Granularity match] --> FIT
        F4[Regulatory gate] --> FIT
    end
    T1 --> PERSONA["Management Persona View"]
    FIT --> PERSONA
```

## 4. Management Persona Lens (quality-focused)

The launcher default surface = portfolio-level aggregation of both tiers with drill-down.

| Persona need | Surface | Backed by |
|---|---|---|
| "Where is portfolio quality drifting?" | Intrinsic Index trend + dimension heatmap | Tier-1 roll-up over time (extend `TrustIndexHeatmap`) |
| "Which use cases are blocked by data?" | Fitness matrix: assets × use cases | Tier-2 verdicts |
| "Am I audit/regulator-ready?" | Regulatory readiness tile | Tier-2 gates + Traceability dimension |
| "What's the remediation backlog & SLA?" | Remediation feed w/ owner + due date | extend `QualityRemediationFeed` |
| "What needs my decision now?" | Top 1–3 prioritized actions, one CTA each | progressive-disclosure first paint |

**First-paint contract:** ≤3 prioritized actions + portfolio Intrinsic Index + regulatory-readiness chip + open-incident count. Everything else collapsed behind progressive reveals.

## 5. Launcher Architecture (mirror command-center)

```mermaid
graph TD
    A["/quality launcher page<br/>textarea + Module dropdown + Quality Agent chip + pulse pills"] --> B{activeTool === null?}
    B -->|launcher mode| C[QualityAgentPanel<br/>streaming + suggestion categories]
    B -->|tool selected| D[ToolModulePreview<br/>record-map → sub-pages]
    C --> E[useQualityStream → /api/quality/agent SSE]
    A --> F[useQualityPulse → /api/quality/pulse]
    A --> G[useIntentSuggestion → quality tool routing]
```

- **TOOLS (Module dropdown):** Portfolio Scorecard (persona default) · Intrinsic Profile (9-dimension drill-down) · Fit Assessment (per use case — reuses `agentic-dqm`) · Fit Library · Lineage & Traceability · Quality Rules · Config & Workflows. Sourced from existing `qualityNavItems`.
- **Suggestion categories (3 tabs, mirroring Risks/Compliance/Automation):**
  - **Measure** — "Profile completeness & validity for ds-claims-2024", "Show timeliness drift this quarter"
  - **Assess fit** — "Is this dataset fit for the T2D survival study?", "Check CDE coverage for submission X", "Verify 5-year longitudinal coverage"
  - **Remediate & certify** — "Draft remediation plan for accuracy gap", "Generate regulator-ready quality report", "Certify asset for FIT"
- **Generative UI turn cards:** quality agent streams phase-by-phase (profile → score → gate-check → verdict), rendering dimension cards + fitness verdict cards (analog to governance `kpiFlow`/`actionModules`).

## 6. Non-Negotiable UX Rules (from M7)

1. Default response payload fits one viewport without scrolling on desktop.
2. All long-form rationale collapsed behind explicit affordances ("Why", "Show trace", "Expand dimensions").
3. Every stage has one primary CTA and at most two secondary actions.
4. Agent output can suggest/draft/summarize; certification + regulatory gates remain deterministic.
5. User context (portfolio, selected asset, active use case, regulatory frame) stays visible and stable across steps.

## 7. Corrective Execution Guardrails (Mandatory, from M7 RCA)

1. **Scaffold lock:** once the launcher shell exists, no new top-of-page chrome without explicit approval.
2. **Behavior-first delivery:** implement progressive-disclosure behaviors inside the approved launcher surface before structural layout changes.
3. **Two-test gate before coding each slice:** a behavior test for the capability + a regression test proving the launcher-first scaffold remains intact.
4. **Safe patch sequencing:** small atomic patches with validation between them; no multi-region destructive edits.
5. **Route liveness gate:** after each structural UI edit, verify `/quality` returns `200` before continuing.
6. **Test process hygiene:** non-watch test runs; terminate lingering watch terminals.
7. **Completion evidence gate:** no "done" claim unless unit tests, focused E2E flow, and `npx tsc --noEmit` all pass in the current state.
8. **Maker/checker split (loop-engineering P10):** the verdict/quality-gate checker runs in a fresh subagent or skill, never as a later prompt in the maker's conversation. The Phase-0 domain service is the deterministic checker; the agent is the maker. See §11 and [docs/loop-engineering.md](../../docs/loop-engineering.md).

## 8. Phased Waves

### Phase 0 — Reconcile the quality model (foundational; ordered sub-sequence, NOT one slice)

**STATUS: COMPLETE (0a–0f). 28 tests green, `tsc --noEmit` clean. Independent SOLID review: APPROVE-WITH-NITS (H1 fixed, M3 fixed; H2/M1/M2 deferred — see repo memory `m8-quality-center-phase0.md`).**

Goal: replace the two partial models with the two-tier ontology before any UI work. **Scope decision (locked): M8 is a typed-contract + UI milestone on mock data.** It does NOT build measurement pipelines. Every dimension is explicitly typed with a `measurementState: "measured" | "unmeasured"`; all 9 default to `unmeasured` until a future milestone adds producers. The Intrinsic Index is only computed over `measured` dimensions and renders an explicit "insufficient measurement" state otherwise — never a fabricated average.

Execute in this strict order (each sub-step compiles + tests green before the next):

- **0a — Additive types.** Add the 9 intrinsic keys to `AssessmentResult.dimensionScores` as OPTIONAL alongside the existing 4. Add `measurementState` per dimension. No consumer changes yet; nothing breaks.
- **0b — Introduce `FitProfile`.** New type carrying CDE coverage, longitudinal, granularity, regulatory. `bias`/`granularity` are COPIED here (still present on the intrinsic type).
- **0c — Migrate consumers one at a time** (full verified list in §2.1): `dimension-metrics.tsx` (the by-name destructure), `confidence-scorecard.tsx`, `selection-assistant.tsx`, `dimension-metrics.test.tsx`, `fit-assessment/page.tsx` mock literal, `comparison-grid.tsx`, `quality-rule-list.tsx` (at `components/features/`), `semantic/data-quality-dashboard.tsx` (UPPERCASE enum — separate representation).
- **0d — Remove `bias`/`granularity`** from the intrinsic type only after 0c is fully green.
- **0e — `intrinsic-quality-service.ts`** (`calculateIntrinsicIndex` over measured dimensions + domain weights config from §10).
- **0f — Refactor `calculateFitScore`** to accept `(profile: FitProfile, ctx)` via a TS overload that preserves the existing `(riskLevel)` signature. The legacy 45/75/92 thresholds stay FROZEN behind the overload, guarded by the existing `fit-score-service.test.ts` (which must keep passing unchanged).
- **Regulatory gate = deterministic, computed in the domain service, never agent-decided** (see §5 verdict-boundary rule).
- **Persistence migration:** if any `AssessmentResult` is persisted (e.g. `handleSaveAssessment` in fit-assessment), add a version tag + read-time adapter so stored 4-key records still resolve. Do NOT orphan saved assessments.
- Tests: index roll-up over measured-only, fit-verdict gating (incl. regulatory hard-gate), unmeasured-state handling, persisted-record adapter.

### Phase 1 — Build a streaming `QualityOrchestrator` (NOT a clone)

**STATUS: COMPLETE. 45 tests green (Phase 0+1), `tsc --noEmit` clean.** Built: `streamQualityGraph` (streamMode:"updates") in the graph module; `QualityOrchestrator.processStream` (`lib/agents/quality/quality-orchestrator.ts`) emitting phase events from real node transitions + structured `complete`; `lib/agents/quality/quality-client.ts` (SSE encoder/reader/client); `app/api/quality/agent/route.ts` (SSE + non-stream fallback); `lib/hooks/use-quality-stream.ts`. Verdict-boundary enforced via deterministic `bandQualityStatus` domain service (`lib/domain/quality/quality-status-service.ts`) — test proves model `status:'pass'` + score 45 → domain `'fail'`. Loop-contract tests: terminates, phase order, structured shape, error-not-throw.

**H2 carry-in: STILL DEFERRED to Phase 2/3** — `calculateFromProfile`/regulatory gate is unit-tested (10 tests) but not UI-wired; `MOCK_DATASETS` carry only `riskLevel`, not per-use-case `FitProfile`s, so wiring now would fabricate profiles (the conflation Phase 0 removed). Wire when fit-assessment is rebuilt with real use-case context. The orchestrator does exercise a deterministic domain verdict end-to-end, satisfying H2's intent for the decision it makes.

**Carry-in from Phase 0 review (H2):** wire `calculateFromProfile` + the regulatory gate into at least one consumer (replace the legacy `calculateFitScore(riskLevel)` call in `fit-assessment/page.tsx`) so the deterministic gate is exercised on real input shapes.

The governance orchestrator token-streams directly from `model.stream()`. Quality has **no orchestrator** — `generateQualityResponse` wraps a LangGraph (`runQualityGraph`) that returns only a final response after completion. There is no token stream to forward. This is from-scratch streaming work.

- Build `QualityOrchestrator.processStream` that emits **phase events from LangGraph node transitions** (profile → score → gate-check → verdict), not token deltas — OR add token streaming to the graph if feasible. Decide via a spike before committing the API.
- Add `app/api/quality/agent/route.ts` SSE route (governance route shape: meta→phase→delta→toolCall→complete→error) + `lib/hooks/use-quality-stream.ts`.
- **Verdict boundary:** the FIT/CONDITIONAL/UNFIT verdict + regulatory gate are computed by the Phase-0 domain service and carried as a structured `toolCall`/result event — NEVER parsed from generated text. If the verdict appears only in LLM prose, the deterministic gate has been silently delegated.
- Keep `chatWithQualityAgent` as fallback until parity verified.
- Tests: SSE frame ordering, phase emission from graph transitions, verdict-carried-as-structured-event (assert verdict is NOT derived from text). **Plus loop-contract tests** (`expectLoopContract`, see §11): `terminates_within(N)`, `produces_shape(verdictSchema)`, `idempotent_on_resume(threadId)`.

### Phase 2 — Launcher shell (behavior-first, no new chrome)

- New `app/quality/page.tsx`: ChatGPT-style textarea, `+ Module` dropdown, Quality Agent chip, Extended Thinking / Upload chips, `launcherMode`/`isWorkspaceActive` state machine.
- Demote current dashboard into `OverviewDashboardPreview` / Portfolio Scorecard (lift-and-shift existing JSX).
- `QualityNav` becomes optional/removed; route still resolves.
- Preserve quality layout's broader access (`PersonaGuard requiredRole="any"` — do NOT copy command-center's `admin`).
- Tests: launcher empty state renders; module selection reveals preview; regression test that overview content still mounts.

### Phase 3 — Progressive-disclosure agent panel

- `QualityAgentPanel` with 3 suggestion tabs + streaming turn cards (phase ladder, tool calls, "Working…", Run again / Refine), cloned from `GovernancePanel` + `GovernanceTurnCard`.
- First paint = top 1–3 actions + one CTA; provenance/full lists collapsed.
- Render dimension cards + fitness verdict cards from the **structured verdict event** (Phase 1), not parsed prose.
- Tests: tab switching, suggestion → stream start, working-state assertion (mock stream + pulse hooks). **Plus a measurable first-paint/viewport gate** (assert collapsed-by-default sections + ≤3 primary actions rendered) so the §6 UX contract is enforced, not just asserted.

### Phase 4 — Tool previews + intent routing + pulse

- `ToolModulePreview` **record-map** (avoid the `switch` SRP smell flagged in command-center) wiring the sub-pages.
- `useQualityPulse` → stat pills (assets monitored, open incidents, avg Intrinsic Index, SLA window); `useIntentSuggestion` extended with quality tool ids for the "Try X" chip.
- Persona Portfolio Scorecard wired to Tier-1 roll-up + Tier-2 fitness matrix.
- Tests: each tool id renders its preview; pulse pills render with default + live source.

### Phase 5 — Cleanup

- Relocate `components/features/command-center/quality-center/*` → `components/features/quality/center/*` (F3, `components/features/quality/` already exists) — isolated, imports-only patch, done last. NOTE: `TrustIndexHeatmap`/`QualityRemediationFeed` (extended in §4) live in this namespace, so Phase 0/4 edits the same files Phase 5 moves — expect to touch them twice; keep the move purely mechanical.
- Consolidate duplicate agent chat surfaces (F4) with an explicit decision: delete `/quality/agents` (`SubAgentPanel`) and keep the panel, OR redirect it into the launcher. Define before starting.
- Final `npx tsc --noEmit` + focused vitest + route-liveness 200 gate.

## 9. Risks

- **Streaming is net-new for quality** — Phase 1 is from-scratch (LangGraph returns only a final response; no token stream). Mitigation: spike the phase-emission approach before committing the API; `chatWithQualityAgent` stays as fallback.
- **Model reconciliation (Phase 0) is a coordinated multi-file refactor, not one slice.** Mitigated by the strict 0a→0f sub-sequence (additive-first, remove-last) and the frozen-threshold overload guarded by the existing test.
- **Mock data, not measured.** The Intrinsic Index is computed over `measured` dimensions only; with zero producers today it renders "insufficient measurement" by default rather than a fabricated number. Measurement pipelines are explicitly out of M8 scope.
- **Persisted `AssessmentResult` drift.** Key changes could orphan saved records — Phase 0e adds a version tag + read adapter.
- **Verdict boundary erosion.** If the FIT/CONDITIONAL/UNFIT verdict is parsed from LLM text, the deterministic gate is silently delegated. Enforced by structured-event test in Phase 1.
- **Namespace move (Phase 5)** touches imports repo-wide — isolate, do last, keep mechanical.
- **Persona guard divergence:** keep quality's `any` access, not command-center's `admin`.

Review status: independent eng-review verified claims F1/F2/F3 (namespace), the `calculateFitScore` thresholds, the 4-key `dimensionScores`, the governance streaming trio, and `PersonaGuard requiredRole="any"`. Corrections applied: `quality-rule-list` path, full consumer inventory (§2.1), Phase 0 re-sequencing, mock-data scope decision, persistence migration, Phase 1 "build not clone", and the verdict-boundary rule.

## 10. Decisions (resolved — these BLOCK Phase 0, so they are decided here)

1. **Regulatory frames** — RESOLVED: start with a small configurable registry of 3 frames (FDA RWE, EMA, internal SOP), each declaring minimum thresholds + mandatory traceability/audit requirements. The deterministic hard-gate reads from this registry; adding frames later is config, not code.
2. **Domain weight defaults** — RESOLVED: ship three named weight profiles (EHR, claims, CRM) in the `intrinsic-quality-service` config. EHR weights Timeliness + Traceability higher; claims weights Completeness + Consistency; CRM weights Clarity + Availability. Exact numbers tuned in Phase 0e; the contract (per-domain profile object) is fixed now so `calculateIntrinsicIndex` has a stable input shape.
3. **F4 agent-surface consolidation** — RESOLVED: delete `/quality/agents` (`SubAgentPanel`) and keep the launcher `QualityAgentPanel` as the single agent surface (decided in Phase 5).

## 11. Loop Engineering Contract

The `QualityAgentPanel` → `QualityOrchestrator` → fit verdict is a **loop**, not a one-shot call, and must follow [docs/loop-engineering.md](../../docs/loop-engineering.md). Two loop families are in play:

- **Family A — agentic execution loop:** the `QualityOrchestrator` LangGraph (profile → score → gate-check → verdict).
- **Family B — evaluator/gate:** the deterministic regulatory hard-gate + fit verdict, computed by the Phase-0 domain service and consumed (never authored) by the agent.

### Principle mapping (which loop-engineering principle each design choice satisfies)

| Principle | M8 application |
|---|---|
| **P2 Own your control flow** | Verdict routing stays in TypeScript (`calculateFitScore` + regulatory registry), not in LangGraph `START→END` edges. |
| **P3 State as reducer** | `mapContextToState`/`mapStateToResult` carry the `FitProfile` + use-case context + `measurementState`; no stateful blob. |
| **P4 Compact errors back into the loop** | `safeParseResponse` failures on the verdict event re-enter as a retry edge, not a `throw`. |
| **P5 Conjunctive stop condition** | Stream terminates on `(verdict emitted as structured event) OR (no-improvement-for-K) OR (iterations ≥ N) OR (latency/cost budget)` — not a bare iteration cap. |
| **P6 Evidence before assertions** | The `complete` SSE frame must carry the structured verdict + measured-dimension set; no "done" without it. |
| **P7 Cheap resume** | `MemorySaver` checkpoint keyed by `threadId = ctx.runId ‖ ctx.requestId` (the 2026-06-09 threading-bug shape) so an interrupted assessment resumes. |
| **P9 Loops are tested software** | Phase-1 `expectLoopContract` asserts termination, verdict-shape, and resume-idempotence. |
| **P10 Maker ≠ checker** | Verdict computed by the domain-service checker, never parsed from the maker LLM's prose (Guardrail 8 + Phase-1 test). |
| **P11 State outside the conversation** | Assessment + audit trail persist to the checkpoint/DB (Phase-0 persistence adapter), not the chat transcript. |

### Substrate reuse (do not reinvent)

- Build on `GraphOrchestrator<TState, TResult>` + `AbstractOrchestrator` like the other 11 orchestrators; clone the `GovernanceStreamEvent` `{phase, step, label}` shape for observability.
- If a future fit-confidence self-correction loop is added, use the planned `LLMJudge` + `convergeOn({ scorer, threshold, maxIterations, noImprovementWindow })` primitives (§4b of the loop doc) rather than a bespoke judge — but the regulatory gate stays deterministic regardless.
- Add a reference eval set under `.planning/evals/quality/` (verdict gating + index roll-up cases) so any future scoring tweak is re-runnable, per the eval-registry recommendation.
