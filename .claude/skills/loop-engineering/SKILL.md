---
name: loop-engineering
description: Design iterative loops that run autonomously — agentic graphs, evaluator-optimizer, ralph verification, code-review patterns, and long-running agent coordination (AutoResearch). Use when designing loops, adding self-correction, defining convergence criteria, building retry/recovery logic, or coordinating multi-iteration tasks with stall detection and governance gates.
---

# Loop Engineering

Design iterative processes that converge on a quality outcome through repeated rounds of execution, assessment, and refinement.

## Five Loop Families

Route to the right family based on the problem:

| Family | Pattern | When to use | Helix examples |
|---|---|---|---|
| **A. Agentic execution** | plan → execute → synthesize | A task that needs planning, tool use, and output | `governanceGraph`, `kpiGraph`, `semanticGraph` |
| **B. Evaluator-optimizer** | generate → judge → refine | Self-correction, quality gates, rubric-based improvement | LangGraph self-correction nodes, `IEvaluatorService` |
| **C. Verification (ralph)** | run → assert → fix → re-verify | E2E testing, regression detection, acceptance criteria | `*-ralph-loop.test.ts`, `gsd-verify-work` |
| **D. Knowledge/iteration** | review → extract → codify → reuse | Cross-session learning, intent debt reduction | `gsd-extract-learnings`, 1→fix→2→re-review |
| **E. Long-running coordination** | guardian ↔ worker + stall detection | Multi-iteration tasks with external deps + autonomous pivots + governance gates | AutoResearch pattern: cohort builders, evidence synthesis, quality iterations |

## Decision Guide

**Does it need planning + tool use?** → Family A
**Does it need self-correction?** → Family B
**Does it need E2E assertion + fix?** → Family C
**Does it need cross-session memory?** → Family D
**Does it require 4+ iterations, external deps, or autonomous pivots?** → Family E (AutoResearch pattern)
**Multiple of the above?** → Orchestrator-workers (A + B + C as subloops)

### Family E: AutoResearch Pattern for Long-Running Agent Coordination

Use when:
- Task requires **4+ iterations** (cohort building, evidence synthesis)
- **External dependencies** delay progress (EHR data, regulatory feeds, approval workflows)
- **Autonomous pivots** needed (agent chooses new structural assumption instead of reusing old directions)

**Core pattern**:
- **Guardian** monitors state, detects stalls (zero findings → stale_count++), routes governance decisions
- **Worker** runs the agentic orchestrator loop (fresh session per iteration)
- **State files** (task_spec.md, progress.json, findings.jsonl, escalations.jsonl, iteration_log.jsonl) = system of record
- **Stall gates** (0→1→2→3+): stall-0/1 allow autonomous pivot; stall-2 escalate to Policy Agent; stall-3 require human approval
- **3-layer watchdog** (L0 shell: 2h timeout, L1 scheduled: hourly governance check, L2 in-session: liveness check)

**Implementation**: Follow Step 1b in [docs/loop-engineering.md](../../docs/loop-engineering.md). Full pharma adaptation in [`.claude/skills/helix-autorearch-integration/SKILL.md`](../helix-autorearch-integration/SKILL.md).

## Required Contract (P5 + P9)

Every loop MUST have:

1. **Stopping condition** — conjunctive, not just `iterations < N`:
   `(eval-score ≥ threshold) OR (no-improvement-for-K-rounds) OR (iterations ≥ N) OR (latency-budget-exhausted)`
2. **Contract test** — at least one test asserting termination and output shape
3. **Memory surface** — `MemorySaver` checkpoint with stable `threadId` (P7)
4. **Evidence** — fresh artifact per iteration (P4)

## Maker/Checker Split (P10)

For any loop with a quality-gate step, **the verifier must be a separately-spawned subagent or skill**, never a later prompt in the same conversation. Codified in AGENTS.md.

## Common Failure Modes

- **Death spiral** — no convergent stopping condition (P5)
- **Silent resume break** — `runId` used instead of stable `threadId` (P7)
- **Error swallowed** — `handleError` returns `{status: 'fail'}` but error never re-enters graph (P4)
- **Maker grades self** — no fresh invocation for checker (P10)
- **Over-engineered** — `GraphOrchestrator` when a single tool-augmented call suffices (P1)

## Reference

**Primary**: [docs/loop-engineering.md](../../docs/loop-engineering.md) — the living reference with full five loop families (A–E), 12 guiding principles, implementation checklist, and milestone exit gate (UX audit + SOLID review + ralph loop in fresh invocations).

**For AutoResearch pattern** (family E long-running coordination): [`.claude/skills/helix-autorearch-integration/SKILL.md`](../helix-autorearch-integration/SKILL.md) — full pharma adaptation with guardian/worker, stall gates, 3-layer watchdog, audit trails, and Phase 15 example.
