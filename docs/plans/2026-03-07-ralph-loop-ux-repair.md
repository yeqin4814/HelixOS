# Ralph Loop and UX Repair Implementation Plan

> **For agent execution:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Restore the failing Ralph loops and fix the highest-priority UX/accessibility defects uncovered during review.

**Architecture:** Keep the repair narrowly scoped to the broken product flows and touched UI surfaces. Reuse the existing business-role state and semantic action plumbing in the AI Registry, keep current Partnership Hub fixtures as truth, make marketplace timeout fallback explicit, and apply a11y fixes directly in the shell, toast, and Snowflake tree structures.

**Tech Stack:** Next.js App Router, React 19, TypeScript, Playwright, Vitest, Tailwind CSS

---

### Task 1: Recreate Red State for Ralph Loops

**Files:**
- Test: `tests/ai-registry-ralph-loop.test.ts`
- Test: `tests/partnership-ralph-loop.test.ts`
- Test: `tests/ralph-loop.test.ts`

**Step 1: Run the existing failing Ralph loop suite**

Run:

```bash
/bin/zsh -lc 'PLAYWRIGHT_TEST_BASE_URL=http://127.0.0.1:3001 NEXT_DISABLE_TURBOPACK=1 npx playwright test tests/ralph-loop.test.ts tests/jarvis-ralph-loop.test.ts tests/ai-registry-ralph-loop.test.ts tests/partnership-ralph-loop.test.ts --reporter=line'
```

Expected: AI Registry business flow fails, Partnership Hub vendor selection fails, marketplace flow passes with fallback escalation risk visible in logs.

**Step 2: Preserve the intended assertions**

- Keep the AI Registry test asserting business-user guided selection.
- Update the Partnership Hub spec to target a vendor that exists in current fixtures only after confirming the desired product surface.
- Leave the marketplace spec asserting persistence and operator visibility.

**Step 3: Re-run only the touched specs as red tests**

Run:

```bash
/bin/zsh -lc 'PLAYWRIGHT_TEST_BASE_URL=http://127.0.0.1:3001 NEXT_DISABLE_TURBOPACK=1 npx playwright test tests/ai-registry-ralph-loop.test.ts tests/partnership-ralph-loop.test.ts tests/ralph-loop.test.ts --reporter=line'
```

Expected: still failing until production fixes land.

### Task 2: Restore AI Registry Business Objective Selection

**Files:**
- Modify: `components/domain/ai/model-registry.tsx`
- Test: `tests/ai-registry-ralph-loop.test.ts`

**Step 1: Write or adjust the failing test first**

- Keep the business-user assertion for a visible objective selector and scientific filtering.

**Step 2: Run the targeted test to verify it fails**

Run:

```bash
/bin/zsh -lc 'PLAYWRIGHT_TEST_BASE_URL=http://127.0.0.1:3001 NEXT_DISABLE_TURBOPACK=1 npx playwright test tests/ai-registry-ralph-loop.test.ts -g "Management/Business Persona Guided Experience" --reporter=line'
```

Expected: FAIL because the selector UI is missing.

**Step 3: Implement the minimal UI**

- Add an objective-selector button group for `business_user`.
- Bind buttons to existing `selectedObjective` state.
- Ensure the selector is keyboard-accessible and visible before the model leaderboard.

**Step 4: Run the targeted test again**

Run the same command.

Expected: PASS.

### Task 3: Repair Partnership Hub Ralph Loop Coverage

**Files:**
- Modify: `tests/partnership-ralph-loop.test.ts`
- Modify: `components/domain/management/partnership-hub.tsx` only if required to expose existing intended labels

**Step 1: Keep the failing test focused on current product behavior**

- Choose a current vendor from the fixture set.
- Assert the radar/advisory/outreach surfaces after selection.

**Step 2: Run the Partnership Hub test to verify the red state**

Run:

```bash
/bin/zsh -lc 'PLAYWRIGHT_TEST_BASE_URL=http://127.0.0.1:3001 NEXT_DISABLE_TURBOPACK=1 npx playwright test tests/partnership-ralph-loop.test.ts --reporter=line'
```

Expected: FAIL before the spec is aligned.

**Step 3: Apply the minimal repair**

- Update the spec to a real vendor fixture.
- Only change component copy/selectors if the user-visible intent is otherwise sound but inaccessible to the test.

**Step 4: Re-run the spec**

Expected: PASS.

### Task 4: Make Marketplace Timeout Fallback Explicit

**Files:**
- Modify: `lib/agents/access-agent.ts`
- Modify: `components/domain/access-request/steps/request-result-step.tsx`
- Test: `tests/ralph-loop.test.ts`

**Step 1: Preserve a failing or incomplete signal**

- Keep the Ralph loop test focused on persistence and reviewed status.
- Add a direct expectation only if the fallback state needs user-visible copy coverage.

**Step 2: Implement minimal fallback signaling**

- Distinguish timeout/system fallback reasoning from ordinary escalation.
- Ensure the result step surfaces that the request was escalated for manual review because automated evaluation degraded.

**Step 3: Re-run the Ralph loop**

Run:

```bash
/bin/zsh -lc 'PLAYWRIGHT_TEST_BASE_URL=http://127.0.0.1:3001 NEXT_DISABLE_TURBOPACK=1 npx playwright test tests/ralph-loop.test.ts --reporter=line'
```

Expected: PASS with clearer degraded-state behavior.

### Task 5: Fix Snowflake Tree Interaction Semantics

**Files:**
- Modify: `app/marketplace/connectors/snowflake/page.tsx`

**Step 1: Add a focused failing test if practical**

- Prefer a component-level test only if existing coverage cannot protect the nested-button regression.
- Otherwise use manual DOM structure verification during implementation and rely on final regression testing.

**Step 2: Implement the minimal structural fix**

- Replace nested buttons with a row button plus a sibling query button, or equivalent valid structure.
- Preserve current visuals and behaviors.
- Add labels to icon-only controls in the connector form.

**Step 3: Verify behavior**

- Check expand/collapse still works.
- Check query action still populates SQL and advances the step.

### Task 6: Fix Toast and Shell Accessibility Baselines

**Files:**
- Modify: `components/ui/toast.tsx`
- Modify: `app/layout.tsx`
- Modify: `components/shell/sidebar-shell.tsx`
- Modify: touched icon-only action surfaces such as `components/domain/collaboration/research-canvas.tsx` and `app/marketplace/datasets/[id]/page.tsx`

**Step 1: Add the missing semantics**

- Toast container gets `aria-live="polite"` and an appropriate status region role.
- Dismiss buttons and icon-only actions get `aria-label`.
- Add a skip link in the root layout that targets the main content container.

**Step 2: Run targeted tests if available**

Run:

```bash
npm test
```

Expected: existing unit tests remain green.

**Step 3: Manually verify no shell regressions**

- Main content remains reachable.
- Skip link is focusable and targets the main content container.

### Task 7: Full Verification

**Files:**
- Verify only

**Step 1: Start the local dev server**

Run:

```bash
/bin/zsh -lc 'NEXT_DISABLE_TURBOPACK=1 npm run dev'
```

Expected: local server boots on an available port.

**Step 2: Run the Ralph loop suite**

Run:

```bash
/bin/zsh -lc 'PLAYWRIGHT_TEST_BASE_URL=http://127.0.0.1:3001 NEXT_DISABLE_TURBOPACK=1 npx playwright test tests/ralph-loop.test.ts tests/jarvis-ralph-loop.test.ts tests/ai-registry-ralph-loop.test.ts tests/partnership-ralph-loop.test.ts --reporter=line'
```

Expected: all targeted Ralph loop tests pass.

**Step 3: Run the relevant unit tests**

Run:

```bash
npm test
```

Expected: no regressions in existing unit coverage.

**Step 4: Commit**

```bash
git add docs/plans/2026-03-07-ralph-loop-ux-repair-design.md docs/plans/2026-03-07-ralph-loop-ux-repair.md tests/ai-registry-ralph-loop.test.ts tests/partnership-ralph-loop.test.ts tests/ralph-loop.test.ts components/domain/ai/model-registry.tsx components/domain/management/partnership-hub.tsx lib/agents/access-agent.ts components/domain/access-request/steps/request-result-step.tsx app/marketplace/connectors/snowflake/page.tsx components/ui/toast.tsx app/layout.tsx components/shell/sidebar-shell.tsx components/domain/collaboration/research-canvas.tsx app/marketplace/datasets/[id]/page.tsx
git commit -m "fix: restore ralph loops and ux accessibility baselines"
```
