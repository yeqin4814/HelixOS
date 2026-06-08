# Helix Build Protocol

This file defines the standard local build and validation flow.

## Baseline-first rule

Before starting new work:

1. install dependencies if needed
2. verify the current branch builds and tests at the appropriate scope
3. only then start the new slice

If baseline verification fails, treat that as the current task unless explicitly deferred in the active plan.

## Standard local sequence

1. `npm install --legacy-peer-deps`
2. `npm run verify:baseline`
3. targeted `npm run test -- <scope>` when available
4. `npm run build` for merge-ready work

## Recommended follow-up scripts

These commands now exist in the repo:

- `npm run init:dev`
- `npm run build:type-check`
- `npm run build:local:green`
- `npm run verify:baseline`
- `npm run verify:changed`

## Working rules

- Targeted validation before broad validation.
- Fix local compile, type, or lint failures in the touched slice before widening scope.
- Do not use passing compilation as a substitute for actual behavior checks.

## Command intent

- `npm run init:dev` prepares the local repo and installs dependencies if needed.
- `npm run build:local:green` runs `next build` with local-safe env defaults for guarded routes.
- Optional overrides: create `scripts/build-local-green.env` from `scripts/build-local-green.env.example`.
- `npm run verify:baseline` runs repo-wide type checking and linting before new work.
- `npm run verify:changed` runs repo-wide type checking plus changed-file linting for tighter edit loops.
