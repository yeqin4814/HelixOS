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

See [docs/harness/SKILL_CATALOG.md](./docs/harness/SKILL_CATALOG.md) for the full tiering model.

## Session rule

Before starting new work, follow [docs/harness/SESSION_PROTOCOL.md](./docs/harness/SESSION_PROTOCOL.md).

## Build, QA, and deploy

- Build protocol: [docs/harness/BUILD_PROTOCOL.md](./docs/harness/BUILD_PROTOCOL.md)
- QA protocol: [docs/harness/QA_PROTOCOL.md](./docs/harness/QA_PROTOCOL.md)
- Deployment entrypoint: [docs/harness/DEPLOYMENT_ENTRYPOINT.md](./docs/harness/DEPLOYMENT_ENTRYPOINT.md)

## Environment setup

- Copy `.env.example` to `.env.local`

