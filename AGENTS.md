## Helix Harness

Use `/browse` for direct browser interaction.
Never use `mcp__claude-in-chrome__*` tools.

Top-level instructions stay short. Canonical workflow docs live in [docs/harness/README.md](./docs/harness/README.md).

## Core routed skills

- Planning and architecture: `/plan-eng-review`, `/plan-ceo-review`, `/to-prd`, `/to-issues`
- Build and debugging: `/tdd`, `/investigate`, `/review`, `/verify-before-complete`, `/health`
- Browser and QA: `/browse`, `/qa`, `/qa-only`
- Shipping and deploy: `/ship`, `/setup-deploy`, `/land-and-deploy`, `/canary`, `/document-release`
- Docs and cleanup: `/write-docs`, `/neat-freak`, `/context-save`, `/context-restore`
- Loop engineering: `/loop-engineering` — Routes to 5 loop families: agentic execution (A), evaluator-optimizer (B), verification/ralph (C), knowledge/iteration (D), **long-running agent coordination with stall detection (E, AutoResearch pattern)** for pharma multi-iteration tasks (cohort builders, evidence synthesis, quality iterations with governance gates)

See [docs/harness/SKILL_CATALOG.md](./docs/harness/SKILL_CATALOG.md) for the full tiering model.

## Session rule

Before starting new work, follow [docs/harness/SESSION_PROTOCOL.md](./docs/harness/SESSION_PROTOCOL.md).

## Loop engineering — maker/checker split

For any loop with a self-correction or quality-gate step, the checker must run in a fresh subagent invocation or skill — never as a later prompt in the same conversation as the maker. See [docs/loop-engineering.md](./docs/loop-engineering.md).

## Milestone exit gate

Before advancing past any completed milestone (or shippable phase), clear the three-part exit gate — **UX audit + SOLID review + Ralph loop** — each in a fresh invocation (maker/checker). Advance only when all three are green alongside the unit suite and `build:local:green`. See [docs/loop-engineering.md](./docs/loop-engineering.md) §5 Step 5.

## Build, QA, and deploy

- Build protocol: [docs/harness/BUILD_PROTOCOL.md](./docs/harness/BUILD_PROTOCOL.md)
- QA protocol: [docs/harness/QA_PROTOCOL.md](./docs/harness/QA_PROTOCOL.md)
- Deployment entrypoint: [docs/harness/DEPLOYMENT_ENTRYPOINT.md](./docs/harness/DEPLOYMENT_ENTRYPOINT.md)

## Environment setup

- Copy `.env.example` to `.env.local`
- Ensure Node.js v20+ and npm v10+ are used.

## Project overview

Helix OS is a Next.js CDO Operating System for pharmaceutical companies. Key routes:
- `/command-center` — Intent launcher (textarea + module dropdown + governance-agent chip + stat pills); Overview / Mission Control / Requests / Issues / Scorecard are tool selections inside the launcher
- `/marketplace` — Data asset discovery and access management
- `/evidence-center` — Evidence portfolio, cohort library, study canvas
- `/research-notebook` — Discovery, screening, synthesis
- `/dossier` — Dossier authoring, data room, surveillance
- `/quality` — Quality monitoring, fit assessment, lineage
- `/safety` — Signal discovery, FAERS, PubMed monitoring
- `/protocols` — Protocol authoring
- `/insights` — Executive insights (business/clinical zones)
- `/jarvis` — Conversational AI agent workspace
- `/governance` — Policy management and governance
- `/contracts` — Data contract management
- `/lineage` — Data lineage visualization
- `/observability` — Platform observability
- `/ai-model-registry` — AI model catalog and benchmarking

See [CLAUDE.md](./CLAUDE.md) for detailed architecture.
See [`.planning/STATE.md`](./.planning/STATE.md) for current milestone and phase state.
