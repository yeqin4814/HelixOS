# Evidence Center RWE Lifecycle Implementation Plan

> **For agent execution:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Make Evidence Center a study-wizard-first, stage-gated RWE execution product with controlled import/pushback integration to Protocol Engine.

**Architecture:** Introduce a single persisted `EvidenceStudy` domain model that owns wizard progression, stage artifacts, readiness gates, and provenance inside Evidence Center. Keep Protocol Engine as the source of truth for protocol authorship, but add explicit handoff records so an RWE protocol can be imported into Evidence Center as a linked copy and later push approved protocol-level updates back upstream.

**Tech Stack:** Next.js App Router, TypeScript, React 19, existing `/api/evidence/*` and `/api/protocols/*` routes, current SQLite/db helpers, Vitest, Playwright.

---

### Task 1: Define the unified Evidence Study domain model

**Files:**
- Modify: `lib/evidence-center/types.ts`
- Modify: `lib/evidence-center/workflow-studies.ts`
- Modify: `lib/evidence-center/workflow-studies-db.ts`
- Test: `lib/evidence-center/workflow-studies.test.ts`

**Step 1: Write the failing test**

Create a unit test that defines the expected persisted shape for a linked RWE study:
- `id`
- `origin` (`wizard` or `protocol_engine_import`)
- `linkedProtocolId`
- `stage`
- `stageStatus`
- `artifacts`
- `gateChecks`
- `pushback`
- `provenance`

Use one test for “new wizard study” and one for “imported protocol study”.

**Step 2: Run test to verify it fails**

Run: `npm test -- lib/evidence-center/workflow-studies.test.ts`

Expected: FAIL because the current types/storage helpers do not support the unified shape.

**Step 3: Write minimal implementation**

Add a normalized `EvidenceStudy` model and supporting enums/interfaces. Keep existing saved workflow draft behavior as a backward-compatible adapter while introducing the new canonical structure.

Implementation notes:
- Add explicit lifecycle stages such as `intake`, `feasibility`, `analytic_design`, `execution_review`, `governance`, `reporting`, `completed`.
- Add stage gate metadata with `requiredArtifacts`, `completedChecks`, `lockedReason`.
- Add provenance metadata per artifact (`mock`, `generated`, `imported`, `approved`).
- Add link metadata for Protocol Engine (`linkedProtocolId`, `lastImportedAt`, `lastPushedAt`, `pushbackEligible`).

**Step 4: Run test to verify it passes**

Run: `npm test -- lib/evidence-center/workflow-studies.test.ts`

Expected: PASS.

**Step 5: Commit**

```bash
git add lib/evidence-center/types.ts lib/evidence-center/workflow-studies.ts lib/evidence-center/workflow-studies-db.ts lib/evidence-center/workflow-studies.test.ts
git commit -m "feat: define unified evidence study lifecycle model"
```

### Task 2: Add stage-gated Evidence Study API contracts

**Files:**
- Modify: `app/api/evidence/studies/route.ts`
- Create: `app/api/evidence/studies/[id]/route.ts`
- Create: `app/api/evidence/studies/[id]/gate/route.ts`
- Create: `app/api/evidence/studies/[id]/pushback/route.ts`
- Test: `tests/evidence-study-api.test.ts`

**Step 1: Write the failing test**

Add API tests for:
- listing unified studies,
- creating a wizard-first RWE study,
- updating stage state,
- refusing gate progression when required artifacts are missing,
- allowing pushback only when approved protocol-level changes exist.

**Step 2: Run test to verify it fails**

Run: `npm test -- tests/evidence-study-api.test.ts`

Expected: FAIL because the routes do not exist or do not enforce stage-gate rules.

**Step 3: Write minimal implementation**

Implement Evidence Study API routes that:
- return the unified study model,
- persist stage and artifact updates,
- validate gate transitions server-side,
- expose a curated pushback endpoint with a diff-friendly payload.

Keep `/api/evidence/studies` backward-compatible during migration, but start returning canonical fields so the wizard and studies list can converge on the same API.

**Step 4: Run test to verify it passes**

Run: `npm test -- tests/evidence-study-api.test.ts`

Expected: PASS.

**Step 5: Commit**

```bash
git add app/api/evidence/studies/route.ts app/api/evidence/studies/[id]/route.ts app/api/evidence/studies/[id]/gate/route.ts app/api/evidence/studies/[id]/pushback/route.ts tests/evidence-study-api.test.ts
git commit -m "feat: add stage-gated evidence study api"
```

### Task 3: Make the Study Wizard the canonical entry flow

**Files:**
- Modify: `app/evidence-center/studies/new/page.tsx`
- Modify: `app/evidence-center/studies/new/page.test.tsx`
- Modify: `components/domain/evidence-center/hypothesis-lab.tsx`
- Modify: `components/domain/evidence-center/in-silico-workbench.tsx`
- Modify: `components/domain/evidence-center/components/analytics-execution-layer.tsx`

**Step 1: Write the failing test**

Extend the wizard tests to cover:
- creating a new canonical `EvidenceStudy`,
- persisting stage completion at each step,
- refusing “Next Phase” when the current stage gate is incomplete,
- resuming a study at the correct stage with correct artifact state.

**Step 2: Run test to verify it fails**

Run: `npm test -- app/evidence-center/studies/new/page.test.tsx`

Expected: FAIL because the current wizard is still mostly local-state-driven and not gate-driven.

**Step 3: Write minimal implementation**

Refactor the wizard so it:
- loads and saves one `EvidenceStudy`,
- computes `canAdvance` from server-backed gate status,
- labels each stage with its readiness,
- writes stage artifacts instead of transient-only component state,
- supports explicit resume from `studyId`.

Do not add new stages yet; align the existing six-step flow to the new lifecycle model first.

**Step 4: Run test to verify it passes**

Run: `npm test -- app/evidence-center/studies/new/page.test.tsx components/domain/evidence-center/hypothesis-lab.test.tsx components/domain/evidence-center/in-silico-workbench.test.tsx`

Expected: PASS.

**Step 5: Commit**

```bash
git add app/evidence-center/studies/new/page.tsx app/evidence-center/studies/new/page.test.tsx components/domain/evidence-center/hypothesis-lab.tsx components/domain/evidence-center/in-silico-workbench.tsx components/domain/evidence-center/components/analytics-execution-layer.tsx
git commit -m "feat: make evidence study wizard stage-gated"
```

### Task 4: Convert the Evidence Center workbench into a stage-aware shell

**Files:**
- Modify: `app/evidence-center/page.tsx`
- Modify: `components/domain/evidence-center/evidence-sidebar.tsx`
- Modify: `components/domain/evidence-center/study-canvas.tsx`
- Modify: `lib/hooks/use-evidence-analytics.ts`
- Test: `tests/evidence-center.spec.ts`

**Step 1: Write the failing test**

Add or update tests so the workbench:
- opens an existing `EvidenceStudy`,
- displays lifecycle stage status in the sidebar,
- disables tabs when prior gates are incomplete,
- clearly distinguishes generated/imported/mock artifacts.

**Step 2: Run test to verify it fails**

Run: `npm test -- tests/evidence-center.spec.ts`

Expected: FAIL because tabs are currently free navigation and several artifacts are still seeded demo data.

**Step 3: Write minimal implementation**

Refactor the workbench to be a shell over the canonical `EvidenceStudy`:
- sidebar reflects stage order and locked/unlocked state,
- tabs read the same study/artifacts the wizard writes,
- mock/demo artifacts remain only behind explicit provenance labels,
- `useEvidenceAnalytics()` reads live study artifacts instead of seeding default CSR/logic bundles automatically.

**Step 4: Run test to verify it passes**

Run: `npm test -- tests/evidence-center.spec.ts`

Expected: PASS for updated flows.

**Step 5: Commit**

```bash
git add app/evidence-center/page.tsx components/domain/evidence-center/evidence-sidebar.tsx components/domain/evidence-center/study-canvas.tsx lib/hooks/use-evidence-analytics.ts tests/evidence-center.spec.ts
git commit -m "feat: make evidence center workbench stage-aware"
```

### Task 5: Add Protocol Engine import into Evidence Center

**Files:**
- Modify: `app/api/protocols/route.ts`
- Modify: `lib/repositories/protocol-repository.ts`
- Create: `app/api/evidence/studies/import-protocol/route.ts`
- Modify: `components/domain/evidence-center/study-canvas.tsx`
- Create: `components/domain/evidence-center/protocol-import-review.tsx`
- Test: `tests/protocol-evidence-import.test.ts`

**Step 1: Write the failing test**

Add tests for importing an RWE-capable protocol into Evidence Center:
- creates an `EvidenceStudy`,
- records `linkedProtocolId`,
- preserves a snapshot of imported protocol fields,
- marks origin as `protocol_engine_import`,
- starts at the correct intake stage.

**Step 2: Run test to verify it fails**

Run: `npm test -- tests/protocol-evidence-import.test.ts`

Expected: FAIL because there is no canonical import route or linked study creation yet.

**Step 3: Write minimal implementation**

Build an explicit import flow:
- user selects a protocol,
- reviews mapped PICO/protocol fields,
- confirms import,
- Evidence Center creates a linked study copy.

Reject non-RWE-compatible protocols unless a clear future extension is defined.

**Step 4: Run test to verify it passes**

Run: `npm test -- tests/protocol-evidence-import.test.ts`

Expected: PASS.

**Step 5: Commit**

```bash
git add app/api/protocols/route.ts lib/repositories/protocol-repository.ts app/api/evidence/studies/import-protocol/route.ts components/domain/evidence-center/study-canvas.tsx components/domain/evidence-center/protocol-import-review.tsx tests/protocol-evidence-import.test.ts
git commit -m "feat: import protocol engine studies into evidence center"
```

### Task 6: Add curated pushback from Evidence Center to Protocol Engine

**Files:**
- Modify: `app/api/protocols/[id]/route.ts`
- Modify: `app/api/evidence/studies/[id]/pushback/route.ts`
- Create: `components/domain/evidence-center/protocol-pushback-review.tsx`
- Modify: `app/evidence-center/studies/page.tsx`
- Test: `tests/protocol-pushback.test.ts`

**Step 1: Write the failing test**

Add tests for pushback behavior:
- only approved protocol-level changes can be pushed,
- transient execution state is excluded,
- the payload includes provenance and diff summary,
- successful pushback updates the linked protocol and records `lastPushedAt`.

**Step 2: Run test to verify it fails**

Run: `npm test -- tests/protocol-pushback.test.ts`

Expected: FAIL because pushback does not exist today.

**Step 3: Write minimal implementation**

Implement curated pushback:
- compare current protocol-level study fields with the imported snapshot,
- show a review UI,
- allow push only for approved changes,
- store a pushback audit record in the Evidence Study.

Do not implement continuous sync.

**Step 4: Run test to verify it passes**

Run: `npm test -- tests/protocol-pushback.test.ts`

Expected: PASS.

**Step 5: Commit**

```bash
git add app/api/protocols/[id]/route.ts app/api/evidence/studies/[id]/pushback/route.ts components/domain/evidence-center/protocol-pushback-review.tsx app/evidence-center/studies/page.tsx tests/protocol-pushback.test.ts
git commit -m "feat: add curated pushback to protocol engine"
```

### Task 7: Add end-to-end lifecycle and resume coverage

**Files:**
- Modify: `tests/evidence-center.spec.ts`
- Create: `tests/evidence-center-wizard-lifecycle.spec.ts`
- Create: `tests/protocol-engine-evidence-handoff.spec.ts`

**Step 1: Write the failing test**

Add Playwright scenarios for:
- new wizard-first study through all enforced gates,
- blocked advancement when required artifacts are missing,
- resume from mid-lifecycle,
- import from Protocol Engine,
- pushback of approved protocol changes.

**Step 2: Run test to verify it fails**

Run: `npx playwright test tests/evidence-center-wizard-lifecycle.spec.ts tests/protocol-engine-evidence-handoff.spec.ts`

Expected: FAIL because the lifecycle and handoff behavior are not fully implemented yet.

**Step 3: Write minimal implementation**

Fill any remaining gaps needed for the end-to-end lifecycle:
- test ids,
- gate messaging,
- provenance badges,
- import/pushback entry points,
- resume state restoration.

**Step 4: Run test to verify it passes**

Run: `npx playwright test tests/evidence-center-wizard-lifecycle.spec.ts tests/protocol-engine-evidence-handoff.spec.ts`

Expected: PASS.

**Step 5: Commit**

```bash
git add tests/evidence-center.spec.ts tests/evidence-center-wizard-lifecycle.spec.ts tests/protocol-engine-evidence-handoff.spec.ts
git commit -m "test: cover evidence center lifecycle and protocol handoff"
```

### Task 8: Remove transitional workflow paths and document the product boundary

**Files:**
- Modify: `components/domain/evidence-center/components/study-design-content.tsx`
- Modify: `components/domain/evidence-center/components/scenario-content.tsx`
- Modify: `app/evidence-center/page.tsx`
- Modify: `app/evidence-center/studies/new/page.tsx`
- Create: `docs/evidence-center-lifecycle.md`

**Step 1: Write the failing test**

Add a lightweight test or assertion pass that verifies:
- there is one canonical wizard entry path,
- transitional step-zero branches are removed,
- lifecycle labels and import/pushback terms match the product model.

**Step 2: Run test to verify it fails**

Run: `npm test -- app/evidence-center/studies/new/page.test.tsx tests/evidence-center.spec.ts`

Expected: FAIL if old transitional branches are still coupled to the wizard.

**Step 3: Write minimal implementation**

Remove or isolate obsolete transitional code, then document:
- Evidence Center as the RWE execution system,
- Protocol Engine as the broader protocol authoring system,
- the hybrid import/pushback integration model.

**Step 4: Run test to verify it passes**

Run: `npm test -- app/evidence-center/studies/new/page.test.tsx tests/evidence-center.spec.ts`

Expected: PASS.

**Step 5: Commit**

```bash
git add components/domain/evidence-center/components/study-design-content.tsx components/domain/evidence-center/components/scenario-content.tsx app/evidence-center/page.tsx app/evidence-center/studies/new/page.tsx docs/evidence-center-lifecycle.md
git commit -m "docs: align evidence center lifecycle and protocol boundary"
```

