# Header Breadcrumb Cleanup Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move module identity into the global breadcrumb chrome and remove redundant page hero headers without losing navigation, controls, filters, or agent entry points.

**Architecture:** First centralize route-to-breadcrumb metadata in the shared shell header so module identity is data-driven and testable. Then migrate layout-owned headers before page-owned headers, preserving any utility rows, tabs, or action controls as lighter top-of-page chrome.

**Tech Stack:** Next.js App Router, React, TypeScript, Vitest, Testing Library

---

### Task 1: Centralize Breadcrumb Metadata

**Files:**
- Create: `/packages/core/shell/src/route-chrome.ts`
- Modify: `/packages/core/shell/src/header.tsx`
- Test: `/tests/unit/components/layout/header-breadcrumb.test.tsx`

- [ ] **Step 1: Add the route metadata helper**

Create `/packages/core/shell/src/route-chrome.ts` with a prefix-based resolver that returns `currentSection` and `currentModule`.

- [ ] **Step 2: Refactor header to use the helper**

Replace the inline `useMemo` block in `/packages/core/shell/src/header.tsx` with a call to the route resolver.

- [ ] **Step 3: Expand breadcrumb tests**

Add assertions for `/protocol-engine`, `/quality`, `/easl-center`, `/command-center`, and `/insights`.

- [ ] **Step 4: Run the focused test**

Run: `npx vitest run tests/unit/components/layout/header-breadcrumb.test.tsx`

Expected: PASS

- [ ] **Step 5: Commit**

Run:

```bash
git add packages/core/shell/src/route-chrome.ts packages/core/shell/src/header.tsx tests/unit/components/layout/header-breadcrumb.test.tsx docs/plans/2026-05-26-header-breadcrumb-cleanup-implementation-plan.md
git commit -m "refactor: centralize route chrome metadata for breadcrumbs"
```

### Task 2: Remove Protocol Engine Hero Header

**Files:**
- Modify: `/app/protocol-engine/layout.tsx`
- Test: breadcrumb test file plus a local UI smoke check for `/protocol-engine`

- [ ] **Step 1: Remove only the branding hero**

Delete `PageHeader` from `/app/protocol-engine/layout.tsx`, but keep the persona guard, tab nav, and the `Autonomous Reasoning` badge.

- [ ] **Step 2: Re-home the badge into compact route chrome**

Place the badge in a slim utility row adjacent to or above the tab nav so functionality remains visible without a hero block.

- [ ] **Step 3: Validate tab behavior**

Open `/protocol-engine`, `/protocol-engine/canvas`, `/protocol-engine/discovery`, and `/protocol-engine/history`.

Expected: active tab state and links unchanged.

- [ ] **Step 4: Commit**

Run:

```bash
git add app/protocol-engine/layout.tsx
git commit -m "refactor: remove protocol engine hero header"
```

### Task 3: Remove Quality And EASL Layout Heroes

**Files:**
- Modify: `/app/quality/layout.tsx`
- Modify: `/app/easl-center/layout.tsx`

- [ ] **Step 1: Remove layout-level PageHeader from Quality**
- [ ] **Step 2: Keep `QualityNav` as the top route chrome**
- [ ] **Step 3: Remove layout-level PageHeader from EASL Center**
- [ ] **Step 4: Tighten spacing so content starts cleanly**
- [ ] **Step 5: Smoke-test `/quality`, `/quality/lineage`, and `/easl-center`**
- [ ] **Step 6: Commit**

### Task 4: Remove Command Center Hero Header

**Files:**
- Modify: `/app/command-center/layout.tsx`

- [ ] **Step 1: Remove `PageHeader` only**
- [ ] **Step 2: Keep nav row, badge counts, and `KPI Agent` trigger intact**
- [ ] **Step 3: Smoke-test all command center tabs and modal open behavior**
- [ ] **Step 4: Commit**

### Task 5: Remove Evidence Center Child Page Headers

**Files:**
- Modify: `/app/evidence-center/studies/page.tsx`
- Modify: `/app/evidence-center/cohorts/page.tsx`
- Modify: `/app/evidence-center/variables/page.tsx`
- Modify: `/app/evidence-center/medtech/page.tsx`

- [ ] **Step 1: Remove local `PageHeader` usage from Studies**
- [ ] **Step 2: Remove local `PageHeader` usage from Cohorts**
- [ ] **Step 3: Remove local `PageHeader` usage from Variables**
- [ ] **Step 4: Remove local `PageHeader` usage from MedTech**
- [ ] **Step 5: Replace header-driven spacing with plain container spacing**
- [ ] **Step 6: Run narrow Evidence Center tests and smoke-test the pages**
- [ ] **Step 7: Commit**

### Task 6: Migrate Standalone Workspace Pages

**Files:**
- Modify: `/app/insights/page.tsx`
- Modify: `/app/triage-hub/page.tsx`
- Modify: `/app/contracts/page.tsx`
- Modify: `/app/lineage/page.tsx`
- Modify: `/app/policies/page.tsx`
- Modify: `/app/management/partnerships/page.tsx`
- Modify: `/app/observability/page.tsx`
- Modify: `/app/observability/nexus-benchmark/page.tsx`
- Modify: `/app/ai-model-registry/page.tsx`
- Modify: `/app/quality/fit-assessment/page.tsx`

- [ ] **Step 1: Remove branding-only headers page by page**
- [ ] **Step 2: Preserve any actions, validators, filters, or side panels**
- [ ] **Step 3: Smoke-test each route**
- [ ] **Step 4: Commit**

### Task 7: Migrate Marketplace And Discovery Pages

**Files:**
- Modify: `/app/marketplace/page.tsx`
- Modify: `/app/marketplace/compare/page.tsx`
- Modify: `/app/marketplace/datasets/page.tsx`
- Modify: `/app/marketplace/products/page.tsx`
- Modify: `/app/marketplace/vendors/page.tsx`
- Modify: `/app/agentic-marketplace/page.tsx`
- Modify: `/app/home/page.tsx`

- [ ] **Step 1: Remove hero headers that duplicate module identity**
- [ ] **Step 2: Keep discovery/search/action controls at the top**
- [ ] **Step 3: Verify both conditional branches in Agentic Marketplace**
- [ ] **Step 4: Smoke-test all routes**
- [ ] **Step 5: Commit**

### Task 8: Migrate Dossier And OMOP Special Cases

**Files:**
- Modify: `/app/dossier/page.tsx`
- Modify: `/app/dossier/authoring/page.tsx`
- Modify: `/app/dossier/synthesis/page.tsx`
- Modify: `/app/dossier/surveillance/page.tsx`
- Modify: `/app/dossier/data-room/page.tsx`
- Modify: `/app/omop-conversion/page.tsx`
- Modify: `/app/omop-conversion/components/omop-header.tsx`

- [ ] **Step 1: Audit each header for structural controls before removal**
- [ ] **Step 2: Split branding from retained local controls**
- [ ] **Step 3: Smoke-test each route individually**
- [ ] **Step 4: Commit**

### Final Verification

- [ ] Run the targeted unit tests for breadcrumb behavior.
- [ ] Run the most relevant route-level tests for any touched module.
- [ ] Perform browser smoke checks for each migrated slice.
- [ ] Confirm no route loses tabs, filters, actions, or agent entry points.