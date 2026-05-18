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
