# Header Cleanup And Breadcrumb Module Labels Execution Plan

## Goal

Remove redundant page-header hero blocks across the local app, move module identity into the global breadcrumb chrome, and preserve all existing navigation, actions, filters, tabs, and agent entry points.

## Non-Negotiable Guardrails

- Do not remove any actions, tabs, status badges, filters, or agent launchers.
- Only remove header content that duplicates module identity already visible in shell chrome.
- Keep route-specific secondary navigation in place.
- Validate each migrated slice before moving to the next one.
- Prefer layout-owned migrations before page-owned migrations.

## Controlling Pattern

- Reference implementation for module identity in breadcrumb: `/app/evidence-center/layout.tsx` plus `/packages/core/shell/src/header.tsx`.
- Current duplication source: `/packages/core/ui/src/page-header.tsx` used from both layouts and pages.
- Global breadcrumb owner: `/packages/core/shell/src/header.tsx`.

## Slice 0: Shared Breadcrumb Infrastructure

### Files To Modify

- `/packages/core/shell/src/header.tsx`
- `/components/layout/header.tsx`
- `/tests/unit/components/layout/header-breadcrumb.test.tsx`

### Files To Add

- `/packages/core/shell/src/route-chrome.ts`

### Execution

1. Add a route metadata registry in `/packages/core/shell/src/route-chrome.ts`.
2. Move `currentSection` and `currentModule` resolution out of `/packages/core/shell/src/header.tsx` and into the registry helper.
3. Keep existing Evidence Center behavior identical.
4. Add module labels for the first migration set:
   - `/protocol-engine` -> `Workspace / Protocol Engine`
   - `/quality` -> `Workspace / Quality Center`
   - `/easl-center` -> `Workspace / EASL Center`
   - `/command-center` -> `Workspace / Governance`
   - `/insights` -> `Workspace / Insights Center`
5. Expand `/tests/unit/components/layout/header-breadcrumb.test.tsx` to assert breadcrumb labels for those modules.

### Validation

- Run the unit test file for header breadcrumbs.
- Spot-check one route from each migrated module in the browser or app shell.

## Slice 1: Protocol Engine Layout Migration

### Files To Modify

- `/app/protocol-engine/layout.tsx`

### What Changes

- Remove the `PageHeader` block.
- Keep the existing tab navigation row unchanged.
- Keep the `Autonomous Reasoning` badge visible by moving it into a compact utility row above or beside the tabs.
- Retain the same spacing rhythm after header removal.

### Functionality To Preserve

- `Overview`, `Authoring Canvas`, `Research Discovery`, and `Version History` tabs.
- Active-tab highlighting.
- Persona guard behavior.

### Validation

- Navigate across all Protocol Engine tabs.
- Confirm active styling still changes with pathname.

## Slice 2: Quality Layout Migration

### Files To Modify

- `/app/quality/layout.tsx`

### What Changes

- Remove the `PageHeader` block.
- Keep `QualityNav` exactly as-is.
- Tighten top spacing so content begins where the nav feels intentional rather than floating under a removed hero.

### Functionality To Preserve

- `QualityNav` links and active state.
- Existing child page layout spacing.
- Persona guard behavior.

### Validation

- Open `/quality` and `/quality/lineage`.
- Confirm nav remains visible and top padding is balanced.

## Slice 3: EASL Center Layout Migration

### Files To Modify

- `/app/easl-center/layout.tsx`

### What Changes

- Remove the `PageHeader` block.
- Replace it with a much lighter top spacing wrapper only if needed.

### Functionality To Preserve

- Persona guard behavior.
- Existing child content entry animation and layout width.

### Validation

- Open `/easl-center`.
- Confirm content starts cleanly without a dead gap at the top.

## Slice 4: Command Center Layout Migration

### Files To Modify

- `/app/command-center/layout.tsx`

### What Changes

- Remove the `PageHeader` block.
- Keep the navigation bar and `KPI Agent` button intact.
- Ensure the nav row becomes the top-level route chrome for this module.

### Functionality To Preserve

- All tab links.
- Badge counts and status colors.
- `KPI Agent` modal trigger.
- Persona guard behavior.

### Validation

- Open each Command Center tab.
- Trigger the KPI Agent modal.

## Slice 5: Evidence Center Child Header Cleanup

### Files To Modify

- `/app/evidence-center/studies/page.tsx`
- `/app/evidence-center/cohorts/page.tsx`
- `/app/evidence-center/variables/page.tsx`
- `/app/evidence-center/medtech/page.tsx`

### What Changes

- Remove local `PageHeader` usage from child pages where the module name is already represented by Evidence Center route chrome.
- Preserve page-specific actions, filters, search bars, table controls, and medtech-specific tools.
- Convert any header-only spacing assumptions into plain container spacing.

### Functionality To Preserve

- Study actions, sorting, and row expansion.
- Cohort search and filters.
- Variable search, filters, and row actions.
- MedTech entry actions and any device-specific controls.

### Validation

- Run the narrow Evidence Center tests already covering Ralph loop and local page rendering.
- Click through each page to verify controls remain reachable.

## Slice 6: Standalone Workspace Pages With Page-Owned Headers

### Files To Modify

- `/app/insights/page.tsx`
- `/app/triage-hub/page.tsx`
- `/app/contracts/page.tsx`
- `/app/lineage/page.tsx`
- `/app/policies/page.tsx`
- `/app/management/partnerships/page.tsx`
- `/app/observability/page.tsx`
- `/app/observability/nexus-benchmark/page.tsx`
- `/app/ai-model-registry/page.tsx`
- `/app/quality/fit-assessment/page.tsx`

### What Changes

- Remove or shrink `PageHeader` where it is primarily branding plus narrative copy.
- Keep any route-local controls, search, status panels, or CTAs.
- If a page has no secondary controls, replace the header with plain top spacing only.

### Functionality To Preserve

- Existing buttons, reload actions, validators, and filtering behavior.
- Any side-panel integrations or agent surfaces.

### Validation

- Smoke-test each page after migration.
- Use one shared checklist: page loads, primary CTA visible, filters/search still usable, no layout jump under global header.

## Slice 7: Marketplace And Discovery Pages

### Files To Modify

- `/app/marketplace/page.tsx`
- `/app/marketplace/compare/page.tsx`
- `/app/marketplace/datasets/page.tsx`
- `/app/marketplace/products/page.tsx`
- `/app/marketplace/vendors/page.tsx`
- `/app/agentic-marketplace/page.tsx`
- `/app/home/page.tsx`

### What Changes

- Remove top hero headers where the page already has strong internal cards, filters, or dashboards.
- For discovery-heavy pages, keep search and action controls at the top, but reduce title-and-description chrome.
- On `/app/agentic-marketplace/page.tsx`, inspect both `PageHeader` usages independently and preserve all switching behavior between states.

### Functionality To Preserve

- Search and filter flows.
- Compare workflows.
- Vendor/product/dataset cards and CTAs.
- Any conditional subviews in Agentic Marketplace.

### Validation

- Smoke-test all marketplace routes.
- Specifically verify Agentic Marketplace branches that currently render two different `PageHeader` blocks.

## Slice 8: Dossier And OMOP Special Cases

### Files To Modify

- `/app/dossier/page.tsx`
- `/app/dossier/authoring/page.tsx`
- `/app/dossier/synthesis/page.tsx`
- `/app/dossier/surveillance/page.tsx`
- `/app/dossier/data-room/page.tsx`
- `/app/omop-conversion/page.tsx`
- `/app/omop-conversion/components/omop-header.tsx`

### What Changes

- Treat these as special cases, not bulk removals.
- Some of these pages likely use `PageHeader` as a structural wrapper around actions, status, and local navigation rather than pure branding.
- Split header content into:
  - module identity to remove
  - retained action bars, tabs, or status regions

### Functionality To Preserve

- Dossier sub-route workflows.
- OMOP conversion controls and any wizard state.
- Any data-room or surveillance actions.

### Validation

- Test each route individually.
- Expect these files to need bespoke adjustments instead of a simple header deletion.

## Execution Order

1. Shared breadcrumb infrastructure.
2. Layout-owned headers: Protocol Engine, Quality, EASL Center, Command Center.
3. Evidence Center child pages.
4. Standalone workspace pages.
5. Marketplace and discovery pages.
6. Dossier and OMOP special cases.

## Regression Checklist For Every Slice

- Breadcrumb shows `Helix / Workspace / <Module>` for the migrated route.
- No action buttons disappear.
- No tabs disappear.
- No search/filter controls move below the fold unexpectedly.
- No extra dead whitespace appears under the global shell header.
- No route loses role gating or modal triggers.

## Suggested Commits

1. `refactor: centralize route chrome metadata for breadcrumbs`
2. `refactor: remove protocol engine hero header`
3. `refactor: remove quality and easl module hero headers`
4. `refactor: simplify command center route chrome`
5. `refactor: remove evidence center child page headers`
6. `refactor: simplify standalone workspace page headers`
7. `refactor: simplify marketplace discovery headers`
8. `refactor: preserve dossier and omop controls without hero headers`