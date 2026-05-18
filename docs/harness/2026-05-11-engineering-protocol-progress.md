# Harness Engineering Progress

Date: 2026-05-11

## Purpose

This memo summarizes what Helix OS has accomplished since tightening the harness engineering protocol and explains how to use the protocol to expand scope without losing baseline stability.

## What Changed

The engineering loop moved from broad exploration and opportunistic cleanup to a strict local-routing workflow:

1. Start from a concrete failing surface, warning tail, file, symbol, or test.
2. Gather only enough context to form one falsifiable local hypothesis.
3. Make the smallest grounded edit that tests that hypothesis.
4. Run the cheapest focused validation immediately.
5. Only after the local slice is clean, rerun broader validation.
6. Use the new repo-wide tail to choose the next slice.

This is now the effective harness protocol for repo hardening work.

## Accomplishments So Far

### Repo health recovered and preserved

- Restored `npm run build:type-check`.
- Restored `npm run verify:baseline`.
- Kept baseline green while continuing warning reduction.
- Reduced the repo to `1220 problems (0 errors, 1220 warnings)` with `[verify:baseline] baseline checks passed`.

### High-noise surfaces were made tractable

The protocol has already cleared or materially reduced warnings in the following areas:

- `packages/core/agents/src`
- `lib/hooks`
- `tests/unit/vitest-tests`
- `tests/unit`
- `tests/`
- `scripts/`
- `packages/domains/evidence-center/src/logic`
- multiple `packages/core/*` slices
- multiple `lib/*` slices
- multiple `components/features/research-notebook/*` slices

### Real regressions were caught early and repaired locally

The tightened loop did more than remove dead imports. It also exposed real control-path problems while keeping the blast radius small.

Examples:

- `app/notebook/page.tsx` hook-order violations were repaired without destabilizing the route.
- `useFeedback()` dependency usage was corrected by destructuring stable callback methods instead of depending on the wrapper object.
- `components/features/research-notebook/layout/TabBar.tsx` was given proper tab semantics instead of keeping invalid `aria-selected` usage on a plain button role.
- `components/features/research-notebook/screening/ScreeningSurface.tsx` was repaired with a stable derived screening state so callback dependencies no longer changed every render.
- `packages/core/auth/src/auth-context.tsx` and `packages/core/auth/src/auth-context.js` were kept backward-compatible after baseline caught a local signature regression in `resolveUserRole`.

### The harness now enforces a repeatable operating rhythm

The main accomplishment is not only the warning-count reduction. It is that the repo now has a validated working method for incremental hardening:

- local hypothesis
- minimal patch
- focused executable validation
- baseline refresh
- next warning tail selection

That rhythm has been exercised repeatedly across frontend, backend, tests, mixed JS/TS surfaces, and generated sibling files.

## The New Protocol

Use this protocol for hardening, cleanup, and low-risk refactors.

### 1. Anchor locally

Start from one of:

- current failing command
- latest baseline tail
- one file with a known warning cluster
- one nearby test or call site

Do not start with broad repo mapping unless there is no concrete anchor.

### 2. Form one falsifiable hypothesis

Examples:

- "This file only has dead imports and unused locals."
- "This hook dependency warning is caused by an unstable derived value created inline."
- "This regression comes from a signature mismatch between source and test callers."

If you cannot state one hypothesis, you have not narrowed scope enough.

### 3. Make one small edit slice

Prefer:

- one file
- one package subdirectory
- one warning cluster from the baseline tail

Avoid mixing unrelated clusters in the same edit batch unless they are mechanically identical and adjacent.

### 4. Validate immediately

Validation order:

1. focused file or package `eslint`
2. focused test or typecheck when relevant
3. full `npm run verify:baseline`

Do not continue editing after the first substantive patch without a focused validation step.

### 5. Use baseline as the routing source

After each clean slice, rerun baseline and follow the new tail. This prevents drifting into stale hotspots and keeps the work grounded in the repo's current state.

## How To Use It For Scope Expansion

Scope expansion should be deliberate, not accidental. The protocol supports widening safely when the current slice is stable.

### Expand by adjacency, not by theme

Good expansion:

- from `packages/domains/evidence-center/src/logic` to the neighboring `src/hooks`
- from one `components/features/research-notebook` subfolder to the next warning-bearing subfolder
- from a source file to its paired generated JS or declaration sibling when baseline proves they must stay aligned

Bad expansion:

- "clean all hooks"
- "fix the whole notebook module"
- "refactor auth while I'm here"

### Expand only after a clean local validation

The rule is:

- if focused validation is clean, you may expand one adjacent slice
- if focused validation fails, repair the same slice first
- if baseline fails, fix the regression before taking new scope

### Prefer the next cheapest discriminating cluster

Choose the next slice by these priorities:

1. smallest number of warnings
2. highest locality
3. lowest semantic risk
4. easiest focused validation path

This is why warning tails are useful. They often expose the next cheapest local cluster automatically.

### Use compatibility-preserving fixes when the slice crosses boundaries

If a slice touches shared contracts, prefer backward-compatible repairs first.

Example:

- when `resolveUserRole` callers still expected an optional third parameter, restoring the optional parameter was cheaper and safer than changing all callers immediately.

### Treat regressions as part of the same slice

When baseline reveals a regression caused by the latest edit, do not open a new workstream. Fix the regression in the same local slice, rerun focused validation, then rerun baseline.

## Practical Expansion Pattern

Use this loop:

1. Run `npm run verify:baseline`.
2. Take the next cheap tail cluster.
3. Read only the files needed for one local hypothesis.
4. Patch the smallest possible slice.
5. Run focused `eslint` or narrow typecheck.
6. If clean, rerun baseline.
7. Repeat with the new tail.

## Current State

As of this memo:

- baseline is green
- typecheck is green
- current verified warning count is `1220`
- the protocol is proven effective for iterative repo hardening

## Why This Matters

The tightened harness protocol is now doing two jobs at once:

- protecting the repo from scope drift and silent regressions
- creating a predictable path to expand hardening work across the codebase

That is the main gain. The repo is healthier, but more importantly, the team now has a repeatable method for making it healthier without repeatedly destabilizing it.