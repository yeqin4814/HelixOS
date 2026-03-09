# Ralph Loop and UX Repair Design

**Date:** 2026-03-07

## Objective

Repair the currently failing Ralph loops while fixing the highest-signal UX and accessibility defects discovered during the review pass.

## Scope

- Restore the AI Registry business-persona guided experience so objective-based filtering is available and testable again.
- Align the Partnership Hub Ralph loop with the current vendor catalog and user-visible outreach flow.
- Make the marketplace access-evaluation path surface timeout fallback as an explicit degraded state rather than silently looking like a healthy agent completion.
- Fix the Snowflake schema-browser interaction structure so the tree row and query action are independently accessible.
- Add baseline accessibility support for async toast announcements, icon-only action labels, and shell-level skip navigation.

## Approaches Considered

### 1. Product-first repair with selective test updates

Restore missing behavior where it should exist, update tests only where current fixtures or intentional copy changed, and patch the UX defects in the touched surfaces.

**Pros**
- Keeps the Ralph suite aligned with intended product behavior.
- Fixes real user-facing regressions instead of weakening tests.
- Limits risk by changing only the affected surfaces.

**Cons**
- Slightly more work than simply editing tests.

### 2. Test-only repair

Update failing tests to match the current UI without restoring the missing behavior.

**Pros**
- Fastest path to a greener suite.

**Cons**
- Codifies regressions.
- Leaves the UX audit findings unresolved.
- Reduces confidence in the Ralph loop coverage.

### 3. Broader component refactor

Use the failing flows as an excuse to split large components and rework adjacent architecture.

**Pros**
- Better long-term maintainability.

**Cons**
- Expands scope materially.
- Higher regression risk for a repair task.

## Chosen Design

Use approach 1.

### AI Registry

- Reintroduce a visible objective-selector surface for `business_user`.
- Keep admin behavior unchanged.
- Reuse the existing `selectedObjective` state and semantic action path already present in the registry component.
- Make the selector use explicit buttons so the current Playwright coverage remains straightforward and accessible.

### Partnership Hub

- Keep the current vendor catalog as the source of truth.
- Update the Ralph loop expectation to target a vendor that actually exists in the current fixture set.
- Verify the selected vendor still drives the radar and advisory/outreach panels.

### Marketplace Ralph Loop

- Preserve the safe fallback to escalation on orchestrator failure.
- Surface the fallback reason in the result state so degraded behavior is distinguishable from a genuine agent decision.
- Tighten test expectations only if needed so the suite still verifies persistence and operator visibility.

### UX and Accessibility Repairs

- Snowflake schema tree: replace nested interactive elements with sibling controls so row expansion and query launching are valid and keyboard-safe.
- Toasts: add live-region semantics and accessible dismiss labels.
- Icon-only controls in touched review areas: add `aria-label`s.
- App shell: add a skip link targeting the main content container.

## Testing Strategy

- Use the existing failing Playwright Ralph loop specs as the first red tests for the loop repairs.
- Add focused component/unit tests only where the UX fixes need direct coverage and existing suites do not exercise them.
- Re-run the Ralph loop test bundle after implementation against a local dev server.

## Out of Scope

- Broad refactoring of large components like `partnership-hub.tsx`.
- Full-codebase accessibility remediation outside the touched surfaces.
- Reworking the access orchestration architecture beyond making timeout fallback explicit.
