# Helix Session Protocol

Every Helix engineering session should follow this lifecycle.

## 1. Orient

- Read `.planning/STATE.md`.
- Read the active phase plan in `.planning/phases/...`.
- Read recent git history: `git log --oneline -5`.
- Read the relevant spec, PRD, or architectural note.

## 2. Verify baseline

- Confirm the repo is in a known-working state before adding scope.
- If the baseline is broken, investigate that first or explicitly record the blocker.
- Do not stack new work on a broken local baseline unless the task itself is to fix the baseline.
- Preferred commands: `npm run init:dev` then `npm run verify:baseline`.

## 3. Select one vertical slice

- Default to one task or one tightly related slice per session.
- If the work is larger, define a sprint contract with explicit done criteria.

## 4. Build

- Implement the smallest end-to-end change.
- Search before adding new code.
- Prefer full implementations over placeholders.

## 5. Evaluate

- Run the cheapest targeted check immediately after the first edit.
- Use browser QA for user-facing changes.
- Use `/review` or `/qa` before calling substantial work done.

## 6. Update durable state

- Update the active phase plan.
- Record progress notes and new bugs.
- Commit with a descriptive message once the slice is valid.

## 7. Clean exit

- Leave the repo working, or explicitly document the broken state and next recovery step.
- Do not leave ambiguous failures behind.
