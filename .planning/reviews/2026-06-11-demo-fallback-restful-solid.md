# Code Review — Demo-Scenario Fallback + RESTful Launcher (SOLID)

**Date**: 2026-06-11
**Scope**: This session's uncommitted work — the demo-scenario launcher fallback (quality + governance) and the RESTful/full-width launcher refactor.
**Files reviewed in depth**: 6 — `lib/agents/quality/quality-demo-scenarios.ts`, `lib/agents/quality/quality-orchestrator.ts`, `lib/agents/governance/governance-demo-scenarios.ts`, `lib/agents/governance/governance-orchestrator.ts`, `app/quality/page.tsx`, `app/command-center/page.tsx`.
**Reviewer**: independent code-reviewer subagent (maker/checker split per loop-engineering P10).

---

## Findings & Disposition

### [CRITICAL] Governance strict-parse masked genuine non-bare-JSON model answers
- **File**: [lib/agents/governance/governance-orchestrator.ts](../../lib/agents/governance/governance-orchestrator.ts) (`parseStrictGovernance`)
- **Issue**: `parseStrictGovernance` did a bare `JSON.parse(raw)`. The reasoning model (Qwen3 thinking model) routinely emits `<think>…</think>` preamble or ```json fences, so a genuine answer threw → fell back to the demo. Violated the "real answer always wins" invariant; the live `delta` preview and final card disagreed.
- **Status**: ✅ FIXED — `parseStrictGovernance` now strips `<think>` blocks, extracts a ```json fence, falls back to the first balanced `{…}` object, then the trimmed whole, validating each candidate. Demo only stands in when no candidate yields a valid `{summary, actions}`. Regression test added (think+fence wrapped answer wins).

### [HIGH] Quality demo overwrote a genuine clean-pass or low-score fail
- **File**: [lib/agents/quality/quality-orchestrator.ts](../../lib/agents/quality/quality-orchestrator.ts)
- **Issue**: `meaningful = score > 0 && findings.length > 0` replaced (a) a clean pass (`score 95, findings []`) with the demo warn, and (b) a genuine catastrophic fail at `score 0` (indistinguishable from the inference-failure sentinel).
- **Status**: ✅ FIXED — fallback now triggers ONLY when `rawAssessment` is null OR it matches the specific inference-failure sentinel (`score 0` + a finding matching `/inference failure/i`). Any score-bearing assessment wins. Two regression tests added (clean pass, genuine score-0 fail).

### [HIGH] Streaming judge is inert / diverges from `process()` — PRE-EXISTING, not introduced
- **File**: [lib/agents/governance/governance-orchestrator.ts](../../lib/agents/governance/governance-orchestrator.ts) (`finish` closure)
- **Issue**: `processStream` emits `complete` with the un-judged result, then a late judge tool-call the UI drops (pendingTurn already null). `process()` returns `judged.result`. This ordering pre-dates this session (the original `processStream` did the same); the `finish()` refactor preserved it verbatim.
- **Status**: ⏸ DEFERRED — pre-existing behavior, out of this change's scope. Flagged for a dedicated governance-judge pass (changing judge ordering risks the ralph test and is a behavioral change beyond the demo fallback).

### [MEDIUM] Duplication — two demo-scenario modules + two launcher URL-state blocks
- **Status**: ⏸ DEFERRED — noted. Extracting `createDemoResolver<T>()` + `matchesTriageIntent()` and a `useLauncherViewState`/`useAgentConversation` hook is a larger refactor; deferred to avoid over-engineering within a fallback-feature change. Tracked here for a future DRY pass.

### [MEDIUM] `process()` lacks the demo fallback (contract divergence with `processStream`)
- **Status**: ⏸ DEFERRED — `process()` is the non-streaming/test path; the launcher uses `processStream`. Acceptable for now; documented divergence.

### [MEDIUM] command-center page redefines orchestrator-owned `GovernanceResult`/`GovernanceToolCall` as partials; [MEDIUM] dead `GOVERNANCE_SUGGESTIONS`; [LOW] switch-vs-record dispatch; [LOW] unguarded judge tool-call index
- **Status**: ⏸ DEFERRED — all pre-existing in `app/command-center/page.tsx`, not introduced or touched by this session's demo-fallback work. Flagged for a command-center cleanup pass.

---

## Verdict-boundary invariant — verified upheld
`extractRawAssessment` strips any model `status` and `bandQualityStatus(score)` is the sole pass/warn/fail source; the demo supplies only `score`. No status parsed from prose. ✔

---

## Severity Summary

| Severity | Count | Fixed This Round | Deferred (pre-existing / scope) |
|----------|-------|------------------|---------------------------------|
| CRITICAL | 1     | 1                | 0                               |
| HIGH     | 2     | 1                | 1 (pre-existing judge ordering) |
| MEDIUM   | 4     | 0                | 4                               |
| LOW      | 2     | 0                | 2                               |

Both invariant-undermining bugs introduced by this change set (CRITICAL JSON-masking, HIGH quality-clean-pass-masking) are fixed and regression-tested.

## Verification

- `npx vitest run` (4 files) — **28 passed** (incl. 3 new regression tests: think/fence answer wins, clean pass wins, genuine score-0 fail wins).
- `npx tsc --noEmit` — clean on all touched files.
- `tests/command-center-ralph-loop.test.ts` — **1 passed in 9.5s** (no regression from the governance orchestrator change).
