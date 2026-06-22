## Helix Harness

Use `/browse` for direct browser interaction.
Use `/qa` or `/qa-only` for browser-based verification workflows.
Never use `mcp__claude-in-chrome__*` tools.

Canonical harness docs live in [docs/harness/README.md](./docs/harness/README.md).

## Core routed skills

- Planning and architecture: `/plan-eng-review`, `/plan-ceo-review`, `/to-prd`, `/to-issues`
- Build and debugging: `/tdd`, `/investigate`, `/review`, `/verify-before-complete`, `/health`
- Browser and QA: `/browse`, `/qa`, `/qa-only`
- Shipping and deploy: `/ship`, `/setup-deploy`, `/land-and-deploy`, `/canary`, `/document-release`
- Docs and cleanup: `/write-docs`, `/neat-freak`, `/context-save`, `/context-restore`

See [docs/harness/SKILL_CATALOG.md](./docs/harness/SKILL_CATALOG.md) for tiering and non-default skills.

## Workflow entrypoints

- Session protocol: [docs/harness/SESSION_PROTOCOL.md](./docs/harness/SESSION_PROTOCOL.md)
- Build protocol: [docs/harness/BUILD_PROTOCOL.md](./docs/harness/BUILD_PROTOCOL.md)
- QA protocol: [docs/harness/QA_PROTOCOL.md](./docs/harness/QA_PROTOCOL.md)
- Deployment entrypoint: [docs/harness/DEPLOYMENT_ENTRYPOINT.md](./docs/harness/DEPLOYMENT_ENTRYPOINT.md)
- Loop engineering reference: [docs/loop-engineering.md](./docs/loop-engineering.md)

## Loop engineering — maker/checker split

For any loop with a self-correction or quality-gate step, the checker must run in a fresh subagent invocation or skill — never as a later prompt in the same conversation as the maker. See [docs/loop-engineering.md](./docs/loop-engineering.md) for the full discipline.

## Milestone exit gate

Before advancing past any completed milestone (or shippable phase), clear the three-part exit gate — **UX audit** (theme-regression + UX guardrails, both light and dark), **SOLID review** (fresh `code-reviewer` subagent, verdict-boundary integrity), and **Ralph loop** (Playwright E2E against a persistent dev server) — each run in a fresh invocation. Advance only when all three are green alongside the unit suite and `build:local:green`; record findings + open follow-ups in repo memory. See [docs/loop-engineering.md](./docs/loop-engineering.md) §5 Step 5.

## Environment setup

- Copy `.env.example` to `.env.local`
- Ensure Node.js v20+ and npm v10+ are used.

## GBrain Configuration (configured by /setup-gbrain)
- Engine: pglite
- Config file: ~/.gbrain/config.json (mode 0600)
- Setup date: 2026-05-05
- MCP registered: no
- Memory sync: artifacts-only
- Current repo policy: read-write

## GBrain Search Guidance (configured by /sync-gbrain)
<!-- gstack-gbrain-search-guidance:start -->

GBrain is set up and synced on this machine. The agent should prefer gbrain
over Grep when the question is semantic or when you don't know the exact
identifier yet. Two indexed corpora available via the `gbrain` CLI:
- This repo's code (registered as `gstack-code-<repo>` source).
- `~/.gstack/` curated memory (registered as `gstack-brain-<user>` source via
  the existing federation pipeline).

Prefer gbrain when:
- "Where is X handled?" / semantic intent, no exact string yet:
    `gbrain search "<terms>"` or `gbrain query "<question>"`
- "Where is symbol Y defined?" / symbol-based code questions:
    `gbrain code-def <symbol>` or `gbrain code-refs <symbol>`
- "What calls Y?" / "What does Y depend on?":
    `gbrain code-callers <symbol>` / `gbrain code-callees <symbol>`
- "What did we decide last time?" / past plans, retros, learnings:
    `gbrain search "<terms>" --source gstack-brain-<user>`

Grep is still right for known exact strings, regex, multiline patterns, and
file globs. The brain auto-syncs incrementally on every gstack skill start.
Run `/sync-gbrain` to force-refresh, `/sync-gbrain --full` for full reindex.

<!-- gstack-gbrain-search-guidance:end -->

## Project Overview

Helix OS is a Next.js 14+ CDO Operating System for pharmaceutical companies, managing the lifecycle, quality, and governance of critical data assets across EHR, claims, clinical trials, and CRM. The app uses a persona-based routing model with 5+ distinct workspaces.

### Architecture

- **Framework:** Next.js 14+ (App Router, RSC), Tailwind CSS, Shadcn/ui
- **Database:** SQLite (local dev), Turso (production), OMOP CDM 5.4
- **AI Substrate:** LiteLLM + Ollama, Qwen 3.5, Gemini, OpenAI, Anthropic
- **Vector DB:** Qdrant
- **Observability:** Langfuse
- **Testing:** Vitest (unit), Playwright (E2E)
- **Monorepo:** Workspaces under `packages/` (core, domains, suites, tools)

### Key Modules (app/ routes)

| Route | Workspace |
|---|---|
| `/command-center` | Intent launcher — ChatGPT-style textarea, `+ Module` dropdown (Overview / Mission Control / Requests / Issues / Scorecard), action chips (Governance Agent / Extended Thinking / Upload File), context stat pills. Overview is one tool selection, not the default render. |
| `/marketplace` | Data asset discovery and access management |
| `/evidence-center` | Evidence portfolio, cohort library, study canvas, stakeholder portal |
| `/research-notebook` | Discovery, screening, synthesis, knowledge graph |
| `/dossier` | Dossier authoring, data room, surveillance, synthesis |
| `/quality` | Quality monitoring, fit assessment, lineage |
| `/safety` | Signal discovery, FAERS, PubMed monitoring, review queue |
| `/protocols` | Protocol authoring and version control |
| `/insights` | Executive insights with business/clinical zones |
| `/jarvis` | Conversational AI agent workspace |
| `/governance` | Policy management and governance command center |
| `/contracts` | Data contract management |
| `/lineage` | Data lineage visualization and audit |
| `/observability` | Platform observability dashboard |
| `/ai-model-registry` | AI model catalog and benchmarking |
| `/cdo` | CDO-specific analytics |

### Module Domains (packages/domains)

Each module has a corresponding domain package: `packages/domains/{module}/`.
Domain packages export types, services, and hooks for their feature area.
Shared infrastructure lives in `packages/core/` (agents, auth, db, plugins, resilience, shell, tenant, ui).

### Agent Architecture

- 6 platform-level agents (Policy, Quality, Access, KPI, Brokerage, Scientific)
- Each orchestrates specialized sub-agents
- EASL (Enterprise Agentic Semantic Layer): Modeling, Context, Memory, Retrieval, Compliance agents
- Uses Qwen-Agent Framework for instruction following and long-context reasoning

### Current Milestone: Milestone 5 — Cohort Library Agentic Workflow Expansion

**Status:** Phase 15 active (intake + semantic grounding). Protocol upload + code-list mapping foundation being built.

**Phases remaining:** 15 (intake), 16 (agentic builder), 17 (feasibility + iteration), 18 (governance + rollout).

See [`.planning/STATE.md`](./.planning/STATE.md) for full state.

### Key Architecture Decisions

1. **Persona-based routing:** Each persona gets a distinct UI palette and workspace shell
2. **Living Case Workflow pattern:** Reusable workflow abstraction extracted from Elicit research (Phase 12 learnings)
3. **URL-backed tab state:** Phase 12 decision — tab state is URL-backed but selected signal remains local workspace state
4. **AI audit separation:** AI audit events separated from human reviewer timeline
5. **SQLite persistence:** Research notebook uses SQLite for native persistence (Phase 3)
6. **Multi-tenant isolation:** Full multi-tenant isolation with governance policies (Phase 6)
7. **FAERS signal dedup:** New imports update existing open product-event signals instead forking duplicates
8. **Cohort intent contracts:** Phase 15 codifies cohort-intent schema from protocol extraction output

### Notable Files

- `docs/PRD.md` — Full product requirements
- `ARCHITECTURE_REVIEW.md` — Architecture review
- `docs/deployment.md` — Deployment protocol
- `lib/domain/` — Domain entities and value objects
- `lib/actions/` — Server actions
- `lib/services/` — Backend services
- `lib/hooks/` — Shared React hooks
- `lib/agents/` — Agent implementations
- `lib/stores/` — Zustand stores

## Session Rule

Before starting new work, follow [docs/harness/SESSION_PROTOCOL.md](./docs/harness/SESSION_PROTOCOL.md).
