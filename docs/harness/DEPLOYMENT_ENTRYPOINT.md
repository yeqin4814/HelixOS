# Helix Deployment Entrypoint

This file is the short harness-facing entrypoint for deployment work.

## Default deployment flow

1. `/setup-deploy` for environment and deploy configuration
2. `/ship` for packaging and release preparation
3. `/land-and-deploy` when merge, deploy, and verification should be one flow
4. `/canary` for post-deploy monitoring
5. `/document-release` to update release-facing docs

## Canonical deployment mechanics

The detailed deployment mechanics remain in:

- [DEPLOYMENT_PROTOCOL.md](../DEPLOYMENT_PROTOCOL.md)

Do not duplicate long deployment mechanics into `AGENTS.md` or `CLAUDE.md`.

## Required checks

- pre-deployment local verification
- remote sync correctness
- build log monitoring
- content grep audit
- log audit
- post-deploy browser verification

See [DEPLOYMENT_PROTOCOL.md](../DEPLOYMENT_PROTOCOL.md) for the exact commands and environment-specific details.
