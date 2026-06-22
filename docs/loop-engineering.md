# Loop Engineering for Helix OS

**Date**: 2026-06-10
**Status**: Living reference. Update when new loop patterns ship.

**Sources synthesized**:
- Addy Osmani — [Loop Engineering](https://addyosmani.com/blog/loop-engineering/) (Jun 7, 2026) — the originating piece for the term.
- Anthropic — [Building Effective Agents](https://www.anthropic.com/engineering/building-effective-agents) (Dec 2024).
- HumanLayer — [12-Factor Agents](https://github.com/humanlayer/12-factor-agents) (2025).
- Eugene Yan — [Patterns for Building LLM-based Systems & Products](https://eugeneyan.com/writing/llm-patterns/) (Jul 2023).
- An inventory of loop artifacts already in the Helix OS repository.

---

## 1. What "loop engineering" means

> **Loop engineering is replacing yourself as the person who prompts the agent — you design the system that does it instead.** (Osmani, 2026) A loop is "a recursive goal where you define a purpose and the AI iterates until complete." The leverage point moved from prompt quality to loop design.

Osmani sources the phrase to two practitioners:

- **Peter Steinberger** — "You shouldn't be prompting coding agents anymore. You should be designing loops that prompt your agents."
- **Boris Cherny** (head of Claude Code, Anthropic) — "I don't prompt Claude anymore. I have loops running that prompt Claude and figuring out what to do. My job is to write loops."

The discipline is the engineering of **iterative processes — agentic, human, or hybrid — that converge on a quality outcome through repeated rounds of execution, assessment, and refinement**, with explicit attention to convergence criteria, observability, and termination.

It has emerged as a distinct discipline because three things became true at the same time:

1. **LLMs are non-deterministic by nature** — single-shot reliability tops out around 70–80% (the "framework demo wall" 12-factor identifies), so any production-grade system must wrap LLM calls in loops that compensate.
2. **Verification is cheaper than generation** for many tasks (Anthropic's *evaluator-optimizer* pattern) — an LLM can grade another LLM's output more reliably than produce it correctly first-try, so cheap loops win.
3. **Compound systems beat monolithic ones** (Anthropic's orchestrator-workers pattern) — but compounds only work if their inter-component loops are engineered, not improvised.

Osmani identifies a layered stack:

- **Harness engineering** — the environment one agent runs inside.
- **Loop engineering** — the harness on a timer, spawning helpers, feeding itself.
- **Factory model** — the system that builds the software.

The discipline covers five overlapping loop families, each of which already exists in Helix:

| Loop family | Where it runs | Helix examples |
|---|---|---|
| **A. Agentic execution loops** | Inside one LangGraph run | `governanceGraph`, `kpiGraph`, `semanticGraph` (plan→execute→synthesize), `teamGraph` (decompose→delegate→synthesize) |
| **B. Evaluator-optimizer / reflection loops** | Inside a graph node or wrapped around one | LangGraph self-correction nodes, `IEvaluatorService` adapter port, Triadic Judge System in `evidence-agents` |
| **C. Verification-driven dev loops** | Outside the app, in tests/CI | Ralph tests (`*-ralph-loop.test.ts` × 7+), `gsd-eval-review`, `gsd-audit-uat` |
| **D. Knowledge / iteration loops** | Across sessions, days, weeks | The 1→fix→2→re-review→3 code-review loop, `gsd-extract-learnings`, data flywheel from user feedback |
| **E. Long-running agent coordination loops** | Across extended sessions with external deps | Multi-iteration cohort builders, evidence synthesis pipelines, quality iterations — patterns where autonomous agents navigate complex tasks with stall detection, governance checkpoints, and audit trails (AutoResearch pattern) |

---

## 2. Guiding principles

Synthesized from canonical sources, pruned to what's actionable for Helix.

### P1. Start with the simplest loop that could possibly work
*Anthropic: "Success in the LLM space isn't about building the most sophisticated system."*
Before reaching for `GraphOrchestrator + MemorySaver + multi-node + structured output`, ask whether a single tool-augmented LLM call would suffice. Half the platform graphs may be over-engineered for their actual user-facing latency budget.

### P2. Own your control flow (don't let the framework own it)
*12-Factor #8.*
`GraphOrchestrator.performWork` is the right pattern — Helix calls `graph.invoke` explicitly inside a typed wrapper. Resist the LangGraph drift toward letting `START → END` edges decide everything; keep conditional routing in TypeScript where it's testable.

### P3. Make state a stateless reducer, not a stateful blob
*12-Factor #5 + #12.*
`mapContextToState(ctx) → State` and `mapStateToResult(state, ctx, threadId) → Result` are reducer signatures. The threading bug fixed on 2026-06-09 (`threadId: ctx.runId || ctx.requestId`) happened because state was being read from the wrong reducer input — that's a loop engineering bug, not a TypeScript bug.

### P4. Compact errors back into the loop
*12-Factor #9.*
`handleError` in every orchestrator currently returns `{text, error, status: 'fail'}` — the error never re-enters the graph as context for a retry. For loops that should self-recover (e.g. malformed structured output, transient gateway timeout, JSON parse failure on `safeParseResponse`), error → next-state should be a graph edge, not a `throw`. Anthropic's evaluator-optimizer is exactly this.

### P5. Bound every loop with a stopping condition that isn't just `iterations < N`
*Anthropic: "it's also common to include stopping conditions to maintain control"* — but pure iteration caps are blunt.
Stopping conditions in Helix should be **conjunctive**: `(eval-score ≥ threshold) OR (no-improvement-for-K-rounds) OR (iterations ≥ N) OR (latency-budget-exhausted) OR (cost-budget-exhausted)`. The 1-2-3 code-review loop terminated on `no new HIGH/MEDIUM findings introduced` — that's the right shape.

### P6. Evidence before assertions, always
*Yan: "How important evals are to the team is a major differentiator between folks rushing out hot garbage and those seriously building products."*
This is already encoded in the `verify-before-complete` skill and `gsd-verify-work`. **Never let a loop declare convergence without producing a fresh artifact in the current turn.** Ralph loops do this well (Playwright trace + screenshot). The code review loop does it well (`npx vitest run ... → 10 passed in 1.29s`). The AI phases need it (`gsd-eval-review` is the right hook).

### P7. Pause/resume loops cheaply — never restart from scratch
*12-Factor #6.*
`MemorySaver` checkpoint with `threadId` is the right abstraction. The threading bug meant resume was silently broken across all platform orchestrators. **Every loop must answer "if this is interrupted mid-iteration, what is the cheapest way to resume?" before it ships.** Workflows that can't be resumed are not loops, they're scripts that happen to repeat.

### P8. Decompose into small, focused loops; don't build mega-loops
*12-Factor #10 + Anthropic's "small composable patterns over complex frameworks".*
The Helix orchestrator boundary (Quality, Reporting, OMOP, Governance, Access, KPI, Policy, Evidence, Insights, Marketplace, Registry, Search, Semantic, Team, Jarvis) is the right granularity. Resist combining them. The `teamGraph` is the only correctly-scoped "loop of loops" — it decomposes into platform agents, each of which is itself a focused loop. That's the orchestrator-workers pattern done right.

### P9. Loops are software — version, test, observe them
*12-Factor cross-cutting + Yan's evals pattern.*
**Every loop should have at least one test that asserts "this loop terminates when expected" and one that asserts "the loop produces the structural output the next stage requires."** The HIGH bugs fixed on 2026-06-09 (team wrapper discarded plan/results, threadId reported wrong UUID) both passed existing tests — the loop contract wasn't asserted.

### P10. Keep the maker away from the checker
*Osmani: "The model that wrote the code is way too nice grading its own homework."*
For any loop with a self-correction step, **the verifier must be invoked as a separately-spawned subagent or skill, never as a later prompt in the same conversation.** Already present in spirit — the Triadic Judge System in `evidence-agents.ts`, the `IEvaluatorService` port separated from `AccessAgentAdapter`, the 1→fix→2→re-review code review loop. The proposed `LLMJudge` primitive should enforce this by construction. Codified as policy in [AGENTS.md](../AGENTS.md) and [CLAUDE.md](../CLAUDE.md).

### P11. State lives outside the conversation
*Osmani: "The agent forgets, the repo doesn't."*
Already encoded — `MemorySaver` checkpoint on disk, audit trail in graph state, `.planning/STATE.md`, `.planning/reviews/YYYY-MM-DD-*.md`, ralph-loop fixtures on disk. The threading bug was a violation of this principle in disguise — `ctx.runId` is in-conversation state, `threadId` is the on-disk pointer.

### P12. The loop changes the work, it does not delete you from it
*Osmani's three hazards: verification, comprehension debt, cognitive surrender.*
"'Done' is a claim, not a proof." Every loop that runs unattended needs a "what would I miss?" review checkpoint at a human-watchable cadence — daily for ralph loops, per-PR for review loops, per-merge for code-fix loops.

---

## 3. Skills needed (for humans and for agents working on Helix)

| # | Skill | Why it matters for loops | Where it shows up in Helix today |
|---|---|---|---|
| 1 | **Convergence-criteria design** | Loops without exit conditions become death spirals or premature commits. Need taste for "good enough." | The 1-2-3 code review loop — the human ran 3 rounds and called it done because Round 3 surfaced only LOW findings |
| 2 | **State-shape design** (reducer thinking) | If the state object is wrong, every loop iteration compounds the error. | `KPIGraphType`, `GovernanceAnnotation`, `TeamGraphType` schemas |
| 3 | **Eval / rubric design** | The only way to know a loop is improving is to measure it. Most teams skip this because it's hard. | `gsd-ai-integration-phase` → AI-SPEC.md eval plan; the Triadic Judge System in `evidence-agents` |
| 4 | **Tool / ACI design** | "Agent-Computer Interface" — Anthropic spent more time on tool design than on prompts for SWE-bench. The shape of the tool determines whether the loop can use it without confusion. | `kpiToolCall`, `ANALYZE_TOOL_CALL` constants, tool-result reducer |
| 5 | **Diff-based reasoning** | Loops produce diffs (state-N+1 vs state-N). Skill is reading what changed and deciding if it's progress, drift, or oscillation. | `git diff` in code review; before/after Playwright snapshots in ralph |
| 6 | **Failure-mode anticipation** | What can go wrong in each iteration? OOM, gateway timeout, JSON parse failure, structured-output schema drift, partial tool result, abort mid-stream. | `safeParseResponse`, `handleError`, `runKPIBestEffort` parallel-safe pattern |
| 7 | **Cost / latency budgeting** | Loops compound cost and latency multiplicatively. Need to budget per-iteration and per-loop. | Tier routing (`fast`/`reasoning`/`default`); blackwell benchmark verdict on Gemma vs Qwen MTP |
| 8 | **Observability instrumentation** | When a loop fails in prod at 3am, you need traces, phase events, audit trails, request IDs. | `GovernanceStreamEvent.phase` with `{phase, step, label}`; `auditTrail` in every graph state; `requestId`/`threadId` plumbing |
| 9 | **Stop-the-loop discipline** | When to break a stuck loop, when to escalate to human, when to ship partial. | "Contact humans with tool calls" (12-factor #7); Helix's `AskUserQuestion` checkpoints in `gsd-debug-session-manager` |
| 10 | **Loop refactoring** | Same as code refactoring but for control flow — extracting helpers, killing duplication across loops (e.g. the `baseState`/`baseErrorResult` finding from yesterday). | The recent SOLID refactor of `governance-orchestrator` |
| 11 | **Memory-surface design** | Osmani's "agent forgets, repo doesn't" rule. Without a deliberate memory surface, loops re-derive intent every cycle. | `.planning/STATE.md`, `.planning/phases/`, `.planning/reviews/`, audit trail in graph state, `MemorySaver` checkpoints |
| 12 | **Skill-writing as intent capture** | Osmani's "intent debt" cure. Converting "we don't do it like this because of that one incident" into a reusable `SKILL.md`. | Existing skills under `.claude/skills/` and `.copilot/skills/`; missing: a `helix-conventions` skill capturing things like "always use `getLangChainModel('reasoning')` not `default` for graph nodes" |

---

## 4. Tools needed

### 4a. Tools Helix already has (and should double down on)

| Capability | Helix asset | Status |
|---|---|---|
| Graph framework | `@langchain/langgraph` `StateGraph` + `MemorySaver` | ✅ Solid, 11+ orchestrators built |
| Typed graph base | `GraphOrchestrator<TState, TResult>` + `AbstractOrchestrator` lifecycle | ✅ Recently hardened |
| Streaming wire | `GovernanceStreamEvent` + SSE encoder + `useGovernanceStream` hook | ✅ Refactored 2026-06-09 |
| Verification loops | Playwright ralph tests (7+ suites) | ✅ Strong pattern, replicate to new features |
| Eval orchestration | `gsd-ai-integration-phase`, `gsd-eval-review`, `EVAL-REVIEW.md` | ✅ Underused — most phases ship without it |
| Code-review loop | 1→fix→2→re-review→3 pattern, saved to `.planning/reviews/` | ⏳ Pattern proven, not yet codified as a skill |
| Tier-aware routing | `getLangChainModel('fast' \| 'reasoning' \| 'default')` with documented benchmark verdict | ✅ Recently formalized |
| Cloud LLM gateway | `ollama.clinivisa.com/v1` (Qwen 35B reasoning) + `:11432` (Gemma fast) | ✅ Operational |
| Memory / state | `MemorySaver` checkpointer, `thread_id` configurable | ✅ But 2026-06-09 bug showed plumbing was wrong end-to-end |
| Observability scaffolding | `agent-middleware.createRunContext`, traces, audit logging | ⚠️ Inconsistent — `auditTrail` exists but isn't surfaced in UI |

### 4b. Tools Helix should add (priority-ranked)

| Priority | Tool / capability | Why | First step |
|---|---|---|---|
| **HIGH** | **LLM-as-judge harness with bias mitigation** (position swap, verbosity normalization, no self-evaluation) | Yan: most patterns above this rely on cheap, reliable judgment. Helix doesn't have one in the substrate yet — the Triadic Judge is bespoke. | Extract Triadic Judge into `packages/core/agents/src/judge/` as `LLMJudge` with `compare(a, b, rubric)` and `score(output, rubric)` |
| **HIGH** | **Convergence-detector primitive** for evaluator-optimizer loops | Currently every loop reinvents "did we improve?" Need a standard `convergeOn({ scorer, threshold, maxIterations, noImprovementWindow })` | Wrap around `LLMJudge` above; export from `graph-orchestrator` companion module |
| **HIGH** | **Eval dataset registry** — persistent, versioned reference inputs/expected outputs per orchestrator | Without these, every loop tweak is a vibe-check. AI-SPEC.md mentions them but no registry exists. | `.planning/evals/<orchestrator>/<version>.jsonl`, loaded by `gsd-eval-review` |
| **HIGH** | **Long-running agent coordination (AutoResearch pattern)** — guardian/worker separation, stall detection (0→1→2→3+ with governance gates), state persistence, audit trails for multi-session orchestrator tasks | Pharma workflows (cohort building, evidence synthesis) require 4–8 iterations with external dependencies (EHR data, regulatory feeds) that agents alone cannot pivot around. AutoResearch codifies: autonomous agents across fresh sessions, stall detection via zero-findings counter, escalate to Policy Agent at stall-2, explicit approval at stall-3+, audit trail for compliance. | Extract pattern into `docs/harness/LONG-RUNNING-AGENT-COORDINATION.md`; codify state file system (`task_spec.md`, `progress.json`, `findings.jsonl`, `escalations.jsonl`, `iteration_log.jsonl`); add stall-detection to `GraphOrchestrator` base class; wire escalations to Policy Agent and `/jarvis/inbox`. See `.claude/skills/helix-autorearch-integration/SKILL.md` for full pharma adaptation. |
| **HIGH** | **Automations-as-heartbeat** — scheduled in-app runs of governance/quality/safety pipelines, findings to a triage inbox | This is the single Helix gap vs. Osmani's substrate. Today the agentic graphs only run when a user request hits them. | Wire `cron` or GitHub Actions for ralph loops + governance pipeline; surface findings into `/jarvis/inbox` |
| **MEDIUM** | **Loop test contract helper** — assert `terminates_within(N)`, `produces_shape(schema)`, `idempotent_on_resume(threadId)` | The 2026-06-09 HIGH bugs would have been caught by these. | Add to `tests/utils/` as `expectLoopContract(orchestrator)` |
| **MEDIUM** | **Trace viewer / replay** — load a `MemorySaver` checkpoint and step through node-by-node | Debugging a stuck or oscillating loop is currently logs-only. Langfuse is mentioned in CLAUDE.md as planned but not wired in. | Wire Langfuse; until then, add a CLI: `npx tsx scripts/replay-thread.ts <threadId>` |
| **MEDIUM** | **Human-in-the-loop checkpoint primitive** | 12-Factor #7 — "contact humans with tool calls". `gsd-debug-session-manager` does this for debugging but agentic graphs don't. | Add `askHumanNode(question, options)` for LangGraph; route to a `/jarvis/inbox` UI |
| **MEDIUM** | **Loop cost meter** — per-iteration token + latency + $ tracking, surfaced into the audit trail | Multiplicative cost is the silent killer. Currently no per-iteration view. | Hook into the existing telemetry timestamps in graph state; emit `cost` field |
| **LOW** | **Loop catalog / pattern library** — internal doc of "here's the canonical Helix shape for an evaluator-optimizer / orchestrator-workers / ralph / code-review loop" | Patterns are emerging but not codified. | This document is the first draft. |
| **LOW** | **Self-consistency sampling helper** — run loop body K times in parallel, vote on result | Yan's "ensembling of multiple model outputs"; useful for high-stakes paths (governance, safety signals). | Cheap to add as a wrapper; only enable on phases that justify the cost |

### 4c. The "five pieces + memory" — Osmani's substrate mapped to Helix

| Osmani's piece | Codex / Claude Code primitive | Helix equivalent | Status |
|---|---|---|---|
| **Automations** (heartbeat) | Automations tab, `/loop`, `/goal`, hooks, GitHub Actions | Playwright ralph loops in CI; `gsd-autonomous` for milestone iteration; **no scheduled in-app automations** for governance/quality/safety phases | ⚠️ Gap — Helix has no `/goal` equivalent for the agentic graphs |
| **Worktrees** (parallel isolation) | `git worktree`, `--worktree`, `isolation: worktree` on subagent | The `insight-center-route-shell` worktree pattern already used in this workspace | ✅ Manual but working |
| **Skills** (codified knowledge) | `SKILL.md` invoked by `$name` or implicit match | `.claude/skills/`, `.copilot/skills/` plus the harness skill catalog in `docs/harness/SKILL_CATALOG.md` | ✅ Strong, underused for Helix-specific intent |
| **Plugins / connectors / MCP** | MCP servers, plugin bundles | Voltagent + LangGraph tool calls; LiteLLM gateway; planned Langfuse | ✅ Partial — MCP not yet first-class |
| **Sub-agents** (maker vs checker) | TOML in `.codex/agents/`, `.claude/agents/`, agent teams | `runSubagent` with named agents (`gsd-code-reviewer`, `gsd-verifier`, `code-reviewer`, `Explore`) plus the platform `GraphOrchestrator` cohort | ✅ Solid, well-used |
| **Memory** (outside conversation) | Markdown files, Linear via MCP, AGENTS.md | `.planning/STATE.md`, `.planning/phases/*/`, `.planning/reviews/`, `CLAUDE.md`, `AGENTS.md`, graph audit trail, `MemorySaver` | ✅ Robust |

**Read of the table**: Helix is strong on 5 of the 6 pieces. The single notable gap is **automations as a first-class loop heartbeat for agentic graphs** — there's no `/loop` or `/goal` equivalent that runs governance/quality/safety pipelines on a cadence and triages findings into an inbox. Today those graphs only run when a user request hits them. That's the highest-leverage missing piece for moving from "agent on demand" to "loop engineering" in the Osmani sense.

---

## 5. Recommendations for continued Helix OS development

### Step 0 — Adopt the maker/checker split as policy

Ratified in [AGENTS.md](../AGENTS.md) and [CLAUDE.md](../CLAUDE.md):

> **For any loop with a self-correction or quality-gate step, the checker must run in a fresh subagent invocation or skill — never as a later prompt in the same conversation as the maker.**

This:
- Codifies what the recent 1→fix→2→re-review code review loop already did intuitively.
- Forces the `LLMJudge` primitive (priority HIGH in §4b) to be designed for cross-invocation use from day one.
- Closes the deferred LOW finding about "persistent threadId test gap" by making fresh-context verification the default.
- Costs nothing and ships today.

### Step 1 — Codify the loop families you already use (including family E)

- This document is the canonical reference.
- **Add a `loop-engineering` skill** at `.claude/skills/loop-engineering/SKILL.md` that triggers on "design a loop", "self-correction", "convergence", "this needs to retry", or "long-running agent task". It should route to one of the five loop families (A–E) and offer the canonical Helix shape.
- **Add the loop-contract test helper** (`tests/utils/expectLoopContract.ts`) and retrofit it onto the platform orchestrator wave tests. This closes the test-gap MEDIUM finding from the 2026-06-09 review.
- **For family E tasks (long-running agent coordination)**, adopt the AutoResearch pattern by default: write `task_spec.md` → initialize state/ directory → run guardian/worker graph across sessions → log findings.jsonl + escalations.jsonl → terminate on convergence or human gate. See Step 1b below.

### Step 1b — Adopt AutoResearch for long-running agent phases

When a phase or orchestrator task requires 4+ iterations, external dependencies (data availability, regulatory feeds, approval workflows), or autonomous pivots, use the AutoResearch pattern:

1. **Initialize state file system:**
   - `{task}/state/task_spec.md` — goal, success criteria, pharma governance boundary
   - `{task}/state/progress.json` — iteration count, stale_count (0→1→2→3+), human checkpoints
   - `{task}/state/findings.jsonl` — append-only audit of every insight with provenance + evidence chain
   - `{task}/state/escalations.jsonl` — human decisions (approval to proceed, scope changes)
   - `{task}/state/iteration_log.jsonl` — per-iteration summary (what tried, what learned, what's blocked)

2. **Implement stall detection & governance gates:**
   - **Stall-0** (no findings in iteration N): Autonomous pivot allowed; agent chooses new structural assumption (e.g., different cohort criteria).
   - **Stall-1** (still zero findings): Continue with agent autonomy; log decision rationale to findings.jsonl.
   - **Stall-2** (three+ iterations, zero findings): Escalate to Policy Agent with `directions_tried.json` + findings. Require explicit approval before continuing.
   - **Stall-3+** (human approval given, still stalled): Escalate to human researcher. Agent is blocked pending intervention.

3. **Heartbeat monitoring (3-layer watchdog):**
   - **L0** (shell guard): Resident process checks task/ mtime every 2h; if stale, log escalation.
   - **L1** (scheduled job, hourly): Governance service queries escalations.jsonl; if stall-2+ without approval, route to `/jarvis/inbox` inbox queue.
   - **L2** (in-session liveness): On each iteration, read escalations.jsonl; pause if unapproved stall-2+ exists.

4. **Convergence & termination:**
   - Conjunctive stopping condition (P5): `(finding_quality_score ≥ threshold) OR (no_improvement_for_K_iterations) OR (iterations ≥ 8) OR (90_min_elapsed) OR (human_stop_signal)`. Default cap is 8 iterations or 90 minutes per session.

5. **Audit compliance:**
   - Every finding includes `audit_tag`, `source_id`, `extraction_method`, `confidence` (0–1), evidence chain link.
   - Every escalation is timestamped and includes rationale.
   - State files are the system of record; conversation context is ephemeral.

For concrete implementation, see [`.claude/skills/helix-autorearch-integration/SKILL.md`](./../.claude/skills/helix-autorearch-integration/SKILL.md) sections 01–08. For Phase 15 (cohort builder) as an example, see sections 09–11.

### Step 2 — Wire the missing primitives (judge, convergence, eval registry)

These three pieces reinforce each other and unlock every advanced loop pattern:

1. `LLMJudge` (extract Triadic Judge) — ~1 day
2. `convergeOn({ scorer, threshold, ... })` primitive — ~1 day, depends on #1
3. Eval dataset registry under `.planning/evals/` + `gsd-eval-review` wiring — ~2 days, depends on #1

After these, the deferred Round 2 MEDIUM finding ("semantic-orchestrator silently switched from 1-LLM router to 3-4 LLM graph — verify intent or restore router") becomes a 1-hour fix: add a routing eval to the registry, run it both ways, ship whichever wins.

### Step 3 — Treat the code-review loop as a first-class engineering pattern

The 1→fix→2→re-review→3 pattern is the right shape for any non-trivial Helix change. Worth formalizing:

- A `/review-loop` skill that runs `/review` → applies fixes → re-runs `/review` → terminates when no HIGH/MEDIUM introduced or N iterations reached.
- Each round saves to `.planning/reviews/YYYY-MM-DD-<scope>-round-N.md`.
- The stopping condition is P5: conjunctive (`no new HIGH/MED OR iterations ≥ 3 OR human stops`).

This generalizes the ralph-loop pattern from tests to code review.

### Step 4 — Close the automations gap

Bring the Osmani heartbeat into Helix:

- A `/loop` equivalent that runs a chosen orchestrator pipeline on a cadence (daily, per-PR, on-merge).
- Findings land in `/jarvis/inbox` as a triage queue rather than getting lost in logs.
- Each automation can call a Helix skill so the recurring prompt stays maintainable.
- For long-running agent tasks (family E), integrate the 3-layer watchdog from Step 1b (L0 shell guard, L1 scheduled job, L2 in-session liveness) to detect stalls automatically.

### Step 5 — Run the milestone exit gate before advancing

**Policy: every milestone (and every shippable phase within it) must clear a three-part exit gate before the next one starts.** This is a knowledge/iteration loop (family D) with a hard convergence criterion: *all three gates green, evidence produced in the current turn (P4), each checker run in a fresh invocation (maker/checker, Step 0).* The maker (the implementer) never grades their own work — each gate is dispatched to a fresh subagent or a scratch harness.

| Gate | What it proves | How it runs (maker/checker) | Convergence criterion |
|---|---|---|---|
| **1. UX audit** | New/changed UI is legible in **both themes** and obeys the UX guardrails (no white-on-white, no `text-white/*` on a theme-adaptive surface, no italics, focus rings present, no AI-slop spacing). | A scratch Playwright harness drives `?tool=…` / route surfaces in **light AND dark** (`localStorage.theme`), rasterizes each text/bg pair through a 1px canvas (resolves `oklab`/`lab`/alpha to true composited RGB), and asserts contrast + guardrails. Removed after the run. Optionally a fresh `design-review` / `gsd-ui-review` subagent for a visual pass. | All theme×surface combinations legible; guardrail assertions pass; screenshots captured as evidence. |
| **2. SOLID review** | The change is extensible and the **verdict boundary holds** (deterministic domain code decides verdicts; agents/UI only narrate/render). | A **fresh `code-reviewer` subagent** reviews the changed surfaces for SRP/OCP/LSP/ISP/DIP + verdict-boundary integrity, returns findings by severity and a one-line verdict (SHIP-AS-IS / SHIP-WITH-FOLLOWUPS / REFACTOR-FIRST). | No BLOCKER/HIGH that violates the verdict boundary or blocks the next milestone; HIGH/MEDIUM either fixed or explicitly logged as a scoped follow-up. |
| **3. Ralph loop testing** | The end-to-end user flow still works through the real app, not just unit mocks. | Playwright E2E (`*-ralph-loop.test.ts` + the feature's hub test) against a **persistent dev server** (async-mode terminal — backgrounding `npm run dev &` in the same shell dies; use `domcontentloaded`, not `networkidle`). | The relevant ralph + hub suites pass; trace/screenshot is the fresh artifact (P4). |

**Stopping condition (P5, conjunctive):** advance only when *gate 1 green AND gate 2 has no boundary-violating BLOCKER/HIGH AND gate 3 green AND unit suite + `build:local:green` are green*. Any failure loops back to fix-then-re-run that gate in a fresh invocation. Findings and the green evidence are recorded in repo memory (`/memories/repo/<feature>.md`) and/or `.planning/reviews/YYYY-MM-DD-<scope>.md` so the next milestone inherits the open follow-ups.

**Why all three, not just tests:** unit tests are the maker grading itself against the maker's own assumptions. The UX audit catches what passes type-check and unit tests but is invisible/illegible to a human (e.g. a preview card that ships `text-white` on a theme-adaptive surface — green tests, white-on-white in light mode). The SOLID review catches extensibility debt and verdict-boundary drift before it compounds into the next milestone. The ralph loop catches integration breaks the unit mocks hide. Each gate is a *different observer* — which is the whole point of the maker/checker split.

---

## 6. What "good loop engineering" looks like in practice for Helix

When the discipline matures, you'll know because:

- **Every orchestrator has a written stopping condition** (not just `END`).
- **Every eval-driven phase has a registry of reference inputs/outputs** that can be re-run on any change.
- **Every loop has a contract test** asserting termination, output shape, and resume-ability.
- **Every loop emits enough phase/cost/audit events** that you can debug a stuck production run from logs alone.
- **Cost and latency per iteration are visible**, so you catch tier bumps before they ship, not after.
- **Human-in-the-loop checkpoints are first-class primitives**, not bolted-on `AskUserQuestion` calls.
- **Agentic graphs run on a heartbeat**, not just on user request — findings triaged into a queue.
- **Every milestone clears the three-part exit gate** (UX audit + SOLID review + Ralph loop) in fresh invocations before the next one starts (Step 5).
- **The five loop families have distinct, named patterns** (A–E) that the next contributor uses by name instead of reinventing.

---

## References

- **Addy Osmani (Jun 7, 2026)** — [Loop Engineering](https://addyosmani.com/blog/loop-engineering/). The originating piece for the term. Five-pieces-plus-memory substrate. The maker/checker split. The three hazards (verification, comprehension debt, cognitive surrender). Sources the phrase to Peter Steinberger and Boris Cherny.
- **Anthropic (Dec 2024)** — [Building Effective Agents](https://www.anthropic.com/engineering/building-effective-agents). Five composable patterns (prompt chaining, routing, parallelization, orchestrator-workers, evaluator-optimizer). Three principles: simplicity, transparency, ACI.
- **HumanLayer (2025)** — [12-Factor Agents](https://github.com/humanlayer/12-factor-agents). Twelve principles for production-grade LLM apps; particularly factors 5, 6, 8, 9, 10, 12.
- **Eugene Yan (Jul 2023)** — [Patterns for Building LLM-based Systems & Products](https://eugeneyan.com/writing/llm-patterns/). Seven patterns plus the data flywheel.

**Supporting (referenced by Osmani):**
- Addy Osmani — [Agent Harness Engineering](https://addyosmani.com/blog/agent-harness-engineering/), [Long-running Agents](https://addyosmani.com/blog/long-running-agents/), [Intent Debt](https://addyosmani.com/blog/intent-debt/), [Comprehension Debt](https://addyosmani.com/blog/comprehension-debt/), [Cognitive Surrender](https://addyosmani.com/blog/cognitive-surrender/), [Agent Skills](https://addyosmani.com/blog/agent-skills/), [The Code Agent Orchestra](https://addyosmani.com/blog/code-agent-orchestra/).
