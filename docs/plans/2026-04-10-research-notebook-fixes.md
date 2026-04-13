# Research Notebook Fixes Implementation Plan

> **For agent execution:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Fix the new research notebook module's broken source removal and graph navigation flows, harden add-finding error handling, improve keyboard and screen-reader access, and replace misleading hard-coded trust/status indicators.

**Architecture:** Keep the current `app/notebook` route and `GhostBrainInterface` shell, but tighten the contracts between page-level orchestration and notebook UI surfaces. Fix behavior through small targeted changes and add regression tests around the broken data-flow boundaries instead of introducing another notebook abstraction.

**Tech Stack:** Next.js App Router, React, TypeScript, Vitest, shadcn/ui, Sonner, Framer Motion.

---

### Task 1: Lock In Broken Notebook Contracts With Tests

**Files:**
- Modify: `vitest-tests/audit-research-notebook.test.ts`
- Create or modify: `vitest-tests/research-notebook-ui-contracts.test.ts`

**Step 1: Write the failing tests**

Add tests for:
- removing a finding or note routes through the correct notebook/item ids
- graph node clicks distinguish `SECTION` from `FINDING`
- optimistic add-finding UI can detect a failed persistence result

**Step 2: Run tests to verify they fail**

Run: `npx vitest run vitest-tests/research-notebook-ui-contracts.test.ts vitest-tests/audit-research-notebook.test.ts`
Expected: FAIL on the newly added assertions.

**Step 3: Commit**

```bash
git add vitest-tests/research-notebook-ui-contracts.test.ts vitest-tests/audit-research-notebook.test.ts
git commit -m "test: capture notebook module regressions"
```

### Task 2: Fix Source Removal And Add-Finding Contracts

**Files:**
- Modify: `app/notebook/page.tsx`
- Modify: `components/notebook/GhostBrainInterface.tsx`
- Modify: `components/notebook/SourceTray.tsx`
- Modify: `lib/hooks/use-notebook-persistence.ts`

**Step 1: Write or extend the failing tests if needed**

Cover:
- finding removal calls `removeFinding(activeNotebookId, findingId)`
- note removal calls `removeNote(activeNotebookId, noteId)`
- add-finding wrappers throw or otherwise signal failure consistently

**Step 2: Run tests to verify they fail**

Run: `npx vitest run vitest-tests/research-notebook-ui-contracts.test.ts`
Expected: FAIL with removal or error-propagation assertions.

**Step 3: Write minimal implementation**

Implement:
- a typed `onRemoveSource` contract that includes source kind and uses the active notebook id
- page-level routing that calls `removeFinding` for findings and `removeNote` for notes
- add-finding wrappers that surface a failed persistence result to callers so optimistic UI can roll back

**Step 4: Run tests to verify they pass**

Run: `npx vitest run vitest-tests/research-notebook-ui-contracts.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add app/notebook/page.tsx components/notebook/GhostBrainInterface.tsx components/notebook/SourceTray.tsx lib/hooks/use-notebook-persistence.ts vitest-tests/research-notebook-ui-contracts.test.ts
git commit -m "fix: repair notebook source actions"
```

### Task 3: Fix Graph Navigation Semantics

**Files:**
- Modify: `components/notebook/layout/NotebookMainSurface.tsx`
- Modify: `components/notebook/GhostBrainInterface.tsx`
- Modify: `components/notebook/ResearchGraphSurface.tsx`

**Step 1: Write the failing test**

Add a test showing:
- section clicks switch to wiki and scroll to section
- finding clicks do not try to scroll to a section id and instead route to a finding-focused action

**Step 2: Run test to verify it fails**

Run: `npx vitest run vitest-tests/research-notebook-ui-contracts.test.ts -t "graph"`
Expected: FAIL

**Step 3: Write minimal implementation**

Implement:
- node-type-aware click handling from graph surface to main surface
- a finding navigation path that opens or focuses the finding instead of emitting the false “not yet mapped” toast

**Step 4: Run test to verify it passes**

Run: `npx vitest run vitest-tests/research-notebook-ui-contracts.test.ts -t "graph"`
Expected: PASS

**Step 5: Commit**

```bash
git add components/notebook/layout/NotebookMainSurface.tsx components/notebook/GhostBrainInterface.tsx components/notebook/ResearchGraphSurface.tsx vitest-tests/research-notebook-ui-contracts.test.ts
git commit -m "fix: make notebook graph navigation type-aware"
```

### Task 4: Repair Core Accessibility And Keyboard Flows

**Files:**
- Modify: `components/notebook/GhostCommandCenter.tsx`
- Modify: `components/notebook/UnifiedIngestionHub.tsx`
- Modify: `components/notebook/ResearchScouter.tsx`
- Modify: `components/notebook/SourceTray.tsx`
- Modify: `components/notebook/discovery/FindingCard.tsx`
- Modify: `components/notebook/layout/NotebookHeader.tsx`

**Step 1: Write the failing tests**

Add tests for:
- icon-only buttons exposing accessible names
- finding cards being keyboard-openable
- filter and upload toggles advertising expanded or purpose state where relevant

**Step 2: Run tests to verify they fail**

Run: `npx vitest run vitest-tests/research-notebook-ui-contracts.test.ts -t "accessibility|keyboard"`
Expected: FAIL

**Step 3: Write minimal implementation**

Implement:
- `aria-label` on icon-only buttons
- keyboard handlers and button semantics for clickable cards or convert to real button affordances where practical
- state attributes such as `aria-expanded` on filter toggles

**Step 4: Run tests to verify they pass**

Run: `npx vitest run vitest-tests/research-notebook-ui-contracts.test.ts -t "accessibility|keyboard"`
Expected: PASS

**Step 5: Commit**

```bash
git add components/notebook/GhostCommandCenter.tsx components/notebook/UnifiedIngestionHub.tsx components/notebook/ResearchScouter.tsx components/notebook/SourceTray.tsx components/notebook/discovery/FindingCard.tsx components/notebook/layout/NotebookHeader.tsx vitest-tests/research-notebook-ui-contracts.test.ts
git commit -m "fix: improve notebook accessibility"
```

### Task 5: Remove Misleading Hard-Coded Trust Signals

**Files:**
- Modify: `components/notebook/SourceTray.tsx`
- Modify: `components/notebook/layout/NotebookWikiIndex.tsx`

**Step 1: Write the failing test**

Add assertions that the tray and wiki index no longer render fake fixed percentages or domain-specific trust text when the module has no computed backing data.

**Step 2: Run test to verify it fails**

Run: `npx vitest run vitest-tests/research-notebook-ui-contracts.test.ts -t "status"`
Expected: FAIL

**Step 3: Write minimal implementation**

Replace:
- hard-coded `98%`, `100%`, and static “grounded in EASL” language

With:
- neutral, data-backed counts or explicitly provisional copy

**Step 4: Run test to verify it passes**

Run: `npx vitest run vitest-tests/research-notebook-ui-contracts.test.ts -t "status"`
Expected: PASS

**Step 5: Commit**

```bash
git add components/notebook/SourceTray.tsx components/notebook/layout/NotebookWikiIndex.tsx vitest-tests/research-notebook-ui-contracts.test.ts
git commit -m "fix: remove misleading notebook status copy"
```

### Task 6: Full Verification

**Files:**
- Modify if needed: `vitest-tests/research-ingestion-actions.test.ts`
- Modify if needed: `lib/actions/research/ingestion-actions.ts`

**Step 1: Run focused notebook verification**

Run:
- `npx vitest run vitest-tests/research-notebook-ui-contracts.test.ts vitest-tests/native-notebook-actions.test.ts vitest-tests/native-notebook-search.test.ts vitest-tests/audit-research-notebook.test.ts`

Expected: PASS

**Step 2: Re-run ingestion coverage if touched**

Run:
- `npx vitest run vitest-tests/research-ingestion-actions.test.ts`

Expected: PASS if ingestion mocks or behavior were changed, otherwise document residual failure.

**Step 3: Commit final verification updates**

```bash
git add vitest-tests/research-notebook-ui-contracts.test.ts vitest-tests/native-notebook-actions.test.ts vitest-tests/native-notebook-search.test.ts vitest-tests/audit-research-notebook.test.ts vitest-tests/research-ingestion-actions.test.ts lib/actions/research/ingestion-actions.ts
git commit -m "test: verify research notebook fixes"
```
