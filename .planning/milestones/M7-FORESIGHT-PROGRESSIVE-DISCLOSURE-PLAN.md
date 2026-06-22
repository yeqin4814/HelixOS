# Milestone 7: Foresight Progressive-Disclosure Implementation Plan

Status: Planned
Owner Surface: Evidence Center
Primary Route: /evidence-center/foresight

Related planning docs:
- [M7-AGENTIC-NEGOTIATION-MEMORY-ROUTING-PRD.md](./M7-AGENTIC-NEGOTIATION-MEMORY-ROUTING-PRD.md)
- [docs/specs/agentic-negotiation-api-spec.md](../../docs/specs/agentic-negotiation-api-spec.md)

## 1. Outcome

Ship Foresight as a guided, generative workspace where users move from signal intake to decision memo and calibration with minimal cognitive load.

Design contract:
- Progressive disclosure: show only the next meaningful control.
- Concise by default: no long narrative unless user asks.
- Intuitive flow: one primary action per stage, clear stage status.

## 2. Non-Negotiable UX Rules

1. Default response payload shown to user must fit one viewport without scrolling on desktop.
2. All long-form rationale is collapsed behind explicit affordances ("Why", "Show trace", "Expand assumptions").
3. Every stage has one primary CTA and at most two secondary actions.
4. Agent output can suggest, draft, and summarize; publication gates remain deterministic.
5. User context (TA, product, active watchlist, active scenario, memo state) remains visible and stable across steps.

## 2.1 Corrective Execution Guardrails (Mandatory)

These controls are derived from the RCA and are mandatory for all M7 implementation waves.

1. Scaffold lock: preserve the existing launcher-first shell in `app/evidence-center/foresight/page.tsx`. No new top-of-page chrome (rails, context strips, stage headers, gate panels) without explicit approval.
2. Behavior-first delivery: implement progressive disclosure behaviors inside the approved launcher surface before introducing any structural layout changes.
3. Two-test gate before coding each slice:
	- Add a behavior test for the requested capability.
	- Add a regression test proving the launcher-first scaffold remains intact.
4. Safe patch sequencing: avoid multi-region destructive edits in one patch; use small atomic patches with immediate validation between them.
5. Route liveness gate: after each structural UI edit, verify `/evidence-center/foresight` returns `200` before continuing.
6. Test process hygiene: use non-watch test runs for verification and terminate lingering watch-mode terminals before new runs.
7. Completion evidence gate: no "done" claim unless unit tests, focused E2E flow, and type-check all pass in the current state.

## 3. Main Workspace Contract

Scope note: the initial M7 delivery must honor the launcher-first scaffold. "Header context rail" and expanded stage controls are behavior contracts, not a requirement to add new top-page UI chrome in the first increment.

### 3.1 Layout Regions

- Header context rail: TA, Product, Watchlist, Stage indicator.
- Main canvas: current stage artifact (signals, branches, memo, calibration).
- Agent panel: concise suggestions, pending actions, one-click transforms.
- Evidence drawer: hidden by default; opens per selected claim or signal.

### 3.2 First Paint Content

Show only:
- Top 1-3 prioritized actionable items.
- Current stage primary CTA.
- Stage completion status chips.

Hide until interaction:
- Full provenance graph.
- Full source list.
- Advanced scenario assumptions.
- Historical calibration curves.

## 4. Step-by-Step Workflow Contract

## Step 1: Signal Intake

Primary CTA: "Plan scenarios"

Generative UI:
- Summarize each priority signal in one sentence.
- Generate "why now" and likely portfolio impact labels.

Progressive reveals:
- "View evidence" opens source snippets.
- "Show all signals" reveals full list and filters.

Exit criteria:
- At least one signal selected and transformed into scenario seed.

## Step 2: Scenario Planning

Primary CTA: "Generate branch set"

Generative UI:
- Propose 2-3 branch variants from selected signals.
- Generate branch impact cards (time, cost, risk, payer impact).

Progressive reveals:
- "Refine assumptions" opens branch assumptions editor.
- "Show uncertainty" reveals confidence interval details.

Exit criteria:
- One active branch selected for memo drafting.

## Step 3: Evidence Foresight Memo

Primary CTA: "Draft memo"

Generative UI:
- Draft one-page memo sections: claim, ask, confidence, key evidence.
- Offer concise alternate framings.

Progressive reveals:
- "Show rationale" expands generation reasoning.
- "Show trace" opens source-to-claim mapping.

Exit criteria:
- Draft exists with all required fields populated.

## Step 4: Counter-Signal Review

Primary CTA: "Resolve critique"

Generative UI:
- Produce strongest counter-argument first.
- Suggest revision patch to claim or confidence.

Progressive reveals:
- "Show more critiques" loads next adversarial arguments.

Exit criteria:
- At least one counter-signal reviewed and resolved.

## Step 5: Publish Gate

Primary CTA: "Publish memo"

Deterministic checks (blocking):
- Claim present.
- Ask present.
- Confidence band present.
- Falsification date present.
- Provenance rendered.
- Counter-signal reviewed.

Progressive reveals:
- Show only failing checks by default.
- "View full checklist" expands all gate items.

Exit criteria:
- Memo published and prediction entry created.

## Step 6: Calibration Roundtable

Primary CTA: "Record outcome" (for resolved predictions)

Generative UI:
- Generate concise lessons learned summary.
- Suggest confidence adjustments for similar future forecasts.

Progressive reveals:
- "Show calibration curve" expands to detailed charts.
- "Show scoring details" reveals metric calculation breakdown.

Exit criteria:
- Prediction resolved with evidence and calibration update.

## 5. Agent Interaction Model

Agent behavior modes:
- Guide mode (default): one recommendation + one next action.
- Draft mode: produce editable artifacts (branch set, memo text, critique response).
- Audit mode (on demand): full provenance and tool trace.

UI response constraints:
- Max 5 bullets in default agent output.
- Max 2 inline CTAs per response.
- Longer content must be hidden behind expanders.

## 6. Event and State Contract

Frontend event groups:
- foresight.signal.*
- foresight.scenario.*
- foresight.memo.*
- foresight.counterSignal.*
- foresight.publish.*
- foresight.calibration.*

Each event must include:
- workspaceContext (ta, product, watchlistId)
- stage
- artifactId (if present)
- timestamp
- actorType (user or agent)

## 7. Implementation Slices

Slice 0: Scaffold protection and safety gates
- Lock in launcher-first invariants with unit and E2E regression checks.
- Add route liveness and verification checklist to execution notes.
- Enforce small-patch sequencing for route-bearing files.

Slice 1: Main workspace shell and stage rail
- Implement stage progression and context behavior within the launcher-first shell.
- Add placeholder progressive disclosure primitives without adding new top-page chrome.

Slice 2: Signal intake and scenario generation cards
- Ship concise signal cards with revealable evidence.
- Ship branch generation cards with assumption reveal.

Slice 3: Memo drafting and counter-signal flows
- Ship concise memo composer.
- Ship adversarial critique pane and resolution patch flow.

Slice 4: Publish gate and prediction ledger creation
- Wire deterministic publication checks.
- Persist prediction metadata for calibration.

Slice 5: Calibration roundtable and feedback loops
- Add resolution capture flow.
- Add calibration summary and expanded scoring surfaces.

## 8. Acceptance Criteria

UX acceptance:
1. New users can complete signal to memo publish without opening advanced panels.
2. No stage displays more than one primary CTA.
3. Default agent outputs remain concise and actionable.

Governance acceptance:
1. Publish blocked when any required field is missing.
2. Published memo always displays source provenance links.

Calibration acceptance:
1. Resolved predictions update scoring artifacts.
2. Calibration summary visible without entering audit mode.

Performance acceptance:
1. Stage transitions are sub-second for cached data surfaces.
2. Signal-to-first-memo draft flow meets milestone latency target under normal conditions.

Execution integrity acceptance:
1. Launcher-first scaffold remains intact across all accepted M7 slices unless an explicit UI-structure change is approved.
2. No temporary route breakage during implementation; `/evidence-center/foresight` liveness remains green after each structural edit.
3. Verification evidence (unit + focused E2E + type-check) is attached before any slice is marked complete.

## 9. Per-Slice Execution Checklist (Template)

Use this checklist at the top of each M7 slice execution note or PR description.

Slice ID: `M7-x`
Owner: `TBD`
Date: `YYYY-MM-DD`

- [ ] Scope lock confirmed: no new top-of-page chrome in `/evidence-center/foresight` unless explicitly approved.
- [ ] Red tests written first:
	- [ ] Requested behavior test
	- [ ] Scaffold-preservation regression test
- [ ] Structural edits applied via small atomic patches (no multi-region destructive patching).
- [ ] Route liveness check after structural edits: `GET /evidence-center/foresight` returns `200`.
- [ ] Focused unit tests pass.
- [ ] Focused E2E tests pass.
- [ ] Type-check passes (`tsc --noEmit`).
- [ ] No lingering watch-mode test sessions before final verification.
- [ ] Verification evidence attached (command + output summary).
