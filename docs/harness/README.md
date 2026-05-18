# Helix Harness

This directory is the canonical entrypoint for Helix OS engineering workflow instructions.

The top-level repo instruction files should stay short and point here.

## Canonical runbooks

- [SKILL_CATALOG.md](./SKILL_CATALOG.md) — which skills are core, optional, or being phased out
- [SESSION_PROTOCOL.md](./SESSION_PROTOCOL.md) — the default session lifecycle
- [BUILD_PROTOCOL.md](./BUILD_PROTOCOL.md) — baseline verification, build, and changed-scope validation
- [QA_PROTOCOL.md](./QA_PROTOCOL.md) — browser authority, QA flow, and evidence rules
- [DEPLOYMENT_ENTRYPOINT.md](./DEPLOYMENT_ENTRYPOINT.md) — deployment flow and links to the detailed deployment protocol

## Status notes

- [2026-05-11 Engineering Protocol Progress](./2026-05-11-engineering-protocol-progress.md) — results from tightening the harness engineering loop and the scope-expansion playbook

## Default engineering loop

1. Read the active phase plan and `.planning/STATE.md`.
2. Verify the baseline before touching new code.
3. Pick one vertical slice.
4. Build the smallest end-to-end change.
5. Run targeted validation immediately.
6. Use browser QA for user-facing flows.
7. Update plan state and docs.
8. Exit with a known-good or explicitly-documented broken state.

## Browser authority

Helix uses `/browse` for direct browser interaction and `/qa` or `/qa-only` for verification workflows.

Do not maintain a second top-level browser authority in repo instructions.
