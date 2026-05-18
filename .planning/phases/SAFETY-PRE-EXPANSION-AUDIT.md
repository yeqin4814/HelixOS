# Safety Module — Pre-Expansion Audit & Gating Tracker

**Date**: 2026-05-13
**Status**: Open — gating Safety module expansion
**Sources**:
- SOLID + UX audit conducted 2026-05-13
- Reference: [DESIGN.md](../../DESIGN.md), [docs/product/safety-elicit-design-patterns.md](../../docs/product/safety-elicit-design-patterns.md)
- Lessons applied from Insight Center post-mortem (deleted 2026-05-13)

## Surface area inspected

| Area | Files | LOC |
|---|---|---|
| UI (`components/features/safety/**`) | 19 | ~9,505 |
| Services (`lib/services/safety/**`) | 9 | ~2,048 |
| API routes (`app/api/safety/**`) | 19 | ~1,316 |
| Domain (`packages/core/domain/src/safety/**`) | 2 | ~233 |
| Tests (`tests/safety/**`) | 26 | — |

Top-line: backend (services + routes + domain) is the strongest layer. UI has accumulated three Insight-Center-shaped risks: a 2,593-LOC god component, three competing command surfaces, and a parallel transcript built ahead of an agent state contract.

---

## Gating queue (do not begin expansion until #1–#4 land)

### G1 · Pick one canonical entry surface — UX-A, UX-B
Three competing entries: `SafetyCanvasHero` (synthesis prompt example), sticky `SafetyCommandBar` (6 quick actions + clarification panel), and `DiscoveryTab` launcher cards (Discovery / Review / Report / Find papers / Chat / Extract). Elicit has one search bar above the screened-paper list. DESIGN.md §3 requires "Contextual Visibility — hidden by default and slide in on-demand." Demote two of the three to progressive disclosure. Hero currently inverts the Surveillance → Synthesis → Authoring ladder by leading with synthesis.

**Acceptance**: One entry surface, others collapsed/contextual. Reviewer's first job (queue triage) is the dominant top-of-fold element.

### G2 · Lock the agent state contract — SOLID-8, UX-G
~400 LOC in `SafetyTabWorkspace` reconstructs `AmbientCaseEntry` threads by parsing CopilotKit `visibleMessages` for a "Sources:" trailer regex and hydrating from undocumented `agent.state` keys (`query`, `insight`, `filters`, `stepCounts`, `completedSteps`, `workflowStep`, `stepDetail`). Zero tests pin the contract. If the agent backend renames a key, UI silently degrades. **Same shape as the Insight Center failure.**

**Acceptance**: Either (a) Zod schema for `agent.state` lives in `packages/core/agents/src/safety/`, emitted by the agent and validated on hydration, with contract tests in both repos; or (b) ambient transcript is deleted and UI uses CopilotKit's native `visibleMessages` directly.

### G3 · Decompose `SafetyTabWorkspace` (2,593 LOC) — SOLID-1
Extract along these seams (no behavior change, all under existing test coverage):
- `hooks/useSafetySignals.ts` (fetch + state for `/api/safety/signals` + signal detail merge)
- `hooks/useSafetyConfigSnapshot.ts` (config + diagnostics + monitored products)
- `hooks/useSafetyFaersAnalysis.ts` (per-signal FAERS scorecard fetch)
- `lib/safety-display-adapters.ts` (`fromApi`, `fromTransition`, `mergeSignalDetail`, `toPriority`, `formatRefreshLabel` — all pure, all testable in isolation)
- `workflow/WorkflowGuide.ts` (declarative table; see G7)
- `layout/SafetyCanvasShell.tsx` (`SafetyCanvasHero`, `CanvasTabStrip`, `CanvasMetricPill`)
- `transcript/useAmbientCaseTranscript.ts` — only if G2 keeps the transcript
- `SafetyTabWorkspace.tsx` becomes composition only, target ≤300 LOC

**Acceptance**: `SafetyTabWorkspace.tsx` ≤300 LOC; each extracted module has unit tests; full safety test suite still green.

### G4 · Collapse the two `SafetyWorkspace` files — SOLID-10
[components/features/safety/SafetyWorkspace.tsx](../../components/features/safety/SafetyWorkspace.tsx) wraps with `<CopilotKit>`; [components/features/safety/layout/SafetyWorkspace.tsx](../../components/features/safety/layout/SafetyWorkspace.tsx) is a re-export of `SafetyTabWorkspace` *without* the provider. Tests can import the bare path and pass while production crashes on `useAgent`. Delete `layout/SafetyWorkspace.tsx`; tests should mount via the canonical entry or use a `<TestCopilotKitProvider>`.

**Acceptance**: Single `SafetyWorkspace` entry; all tests render via the same provider tree as production.

---

## Post-gating priorities (start expansion only after these are scheduled)

### G5 · Promote `acceptedAssessment` + `branchArtifacts` out of `notes` text — SOLID-9
`SafetyCandidateSignal.notes?: string` JSON-encodes structured data parsed by `lib/safety/signal-notes`. Provenance and reviewer-accepted artifacts deserve real tables with migrations and indexes — same data model risk that bit Insight Center.

### G6 · Land Elicit-density in evidence cards — UX-D, UX-E
- `AiAssessmentCard` is missing inline override actions (validate / dismiss / escalate) — today these live in a separate protected-action modal in `SignalDetailPanel`.
- `SafetyLiteratureReviewItem` has `relevanceScore?` but no `supportingQuote`. Pattern doc §2.3 explicitly requires "exact quote cited by AI"; without it accept/reject is a coin flip.

### G7 · Replace `workflowGuide` cascade with declarative table — OCP, SOLID-4
[`SafetyTabWorkspace.tsx` lines ~693–860](../../components/features/safety/layout/SafetyTabWorkspace.tsx) is a hand-written `if/else` ladder over (tab × role × predicate). Replace with `WorkflowStep[]` table; new persona/state becomes a row, not an edit.

### G8 · Extract typed `SafetyApiClient` — DIP, SOLID-7
9 raw `fetch('/api/safety/...')` sites in UI components. Extract `createSafetyApiClient(): SafetyApi` returning typed `Result<T>`. Inject via context. Tests stop stubbing `global.fetch`.

### G9 · Render the pipeline funnel as workspace header — UX-F
[`SignalPipelineFunnel`](../../components/features/safety/pipeline/SignalPipelineFunnel.tsx) (70 LOC, computed by `computePipelineCounts`) is built but orphaned. Pattern doc §2.4 makes it the PRISMA-style provenance frame.

### G10 · Re-skin against DESIGN.md tokens — UX-C
Safety surfaces use `bg-white/95` + `font-serif` + amber surfaces with `dark:` variants bolted on. DESIGN.md mandates `#020617` OLED bg, `Fira Code` headings, glassmorphism (`backdrop-blur-lg bg-white/5 border border-white/10`). Single dedicated re-skin pass, do not let it drift further.

### G11 · Decompose `DiscoveryTab` (1,389) and `SafetyAgentPanel` (941) — SOLID-2
Same split-by-responsibility pass as G3.

### G12 · Move pure classifiers off `lib/services/safety/` — SOLID-11
`DiscoveryTab` (client) imports `discovery-command-service`; sibling files in that folder import `@/packages/core/db/src`. One typo from pulling Postgres into a client bundle. Move pure classifiers to `lib/safety/`.

### G13 · Centralize browser storage — UX-I
6 keys with no registry, no migration, no TTL: `safety-workspace-last-tab`, `…last-signal`, `…case-stage-map`, `…filters`, `safety-scan-schedule`, `safety-last-scan-ts`. Wrap in `safetyWorkspaceStorage` adapter.

### G14 · Tighten props on `SignalDetailPanel` — ISP, SOLID-6
13 callbacks in one props bag. Split into `SignalAssignmentControls`, `SignalLifecycleControls`, `SignalLiteraturePanel`, `SignalExportControls`.

### G15 · Move `buildAiAssessmentStub` out of `types.ts` — SRP, SOLID-3
Domain logic synthesizing citation text lives in a types file with no tests; stub can be silently rendered as if it were a real model output.

### G16 · Read-only persona path — UX-K
Domain has `pv_read_only`; UI branches only on `isPVAdmin` vs `isPVScientist`. Read-only reviewers fall into the scientist branch and hit 403s on action buttons.

### G17 · "Share signal" + JSON dossier export — UX-J
`signalId` is in URL params (good) but no copy-share-link affordance and no JSON dossier export for downstream regulatory tools.

### G18 · Strategy registry for `inferDiscoveryIntent` — OCP, SOLID-5
String-heuristic classifier hardcodes `analyticalMethod` / `sources`. New methods require editing two enum unions plus inference helpers.

### G19 · Delete or align `safety-mock-data.ts` — SOLID-12
205 LOC defines `SafetySignalRecord` with `status:`; live code uses `SafetySignalDisplay.state:`. The Insight-Center "wired the mock by accident" risk is sitting in tree.

### G20 · Collapse the three "next step" copy systems — UX-H
`NextStepCard`, `SafetyCommandBar` quick-actions, and `pendingClarification` all suggest the next action with different copy. Pick one.

---

## Out of scope for this audit

- Adding new Safety features (literature watchlist scoring, FAERS comparator engine, etc.) — gated until at least G1–G4 land.
- Backend rewrite. Services + routes + domain are clean; no service-level findings.
- Performance / bundle-size analysis. Worth a follow-up after G3 lands so each module can be measured independently.

## Decision log

| Date | Decision | Rationale |
|---|---|---|
| 2026-05-13 | Audit conducted before next phase per user direction | Apply Insight Center lessons; avoid demo-first / non-Helix-UX / contract-after-UI repeat |
| 2026-05-13 | G1–G4 declared hard gates | These are the four findings that match Insight Center failure modes 1:1 |
