# Safety Refactor Implementation Plan

This plan converts the Elicit workflow analysis and updated Safety PRD into executable UI slices with owning files, delivery order, and validation targets.

The concrete interaction model and right-panel/action-suggestion contracts that govern this plan are defined in [docs/safety-progressive-disclosure-interaction-model.md](/Users/qin.ye/Documents/Projects/Helix/HelixOS/docs/safety-progressive-disclosure-interaction-model.md).

## Objective

Refactor the Safety workspace toward a Living Case Workflow inspired by Elicit:

- launchpad-first Discovery
- synthesis-first Review
- narrative-first Report
- progressive disclosure by stage
- cognitive zoning so each stage exposes only the controls needed for that stage
- evidence and workflow steps kept adjacent to the active artifact

## Design Contract

The implementation must preserve these product-level rules:

- Discovery is a start or resume surface, not a dense dashboard.
- Review is the primary interpretation zone for evidence, synthesis, and human decisions.
- Report is a dossier zone for narrative assembly, provenance review, sharing, and export.
- The active case must survive stage switches, recents reopening, and deep links.
- Secondary controls should appear contextually inside the current stage rather than as permanent chrome.

## Slice 1: Discovery Launchpad

Status: Largely complete

Goal:

- Make Discovery feel like a start or resume surface instead of a dashboard mosaic.
- Expose explicit `Workflows`, `Tools`, and `Recents` sections above the candidate queue.

Owning files:

- [components/features/safety/discovery/DiscoveryTab.tsx](/Users/qin.ye/Documents/Projects/Helix/HelixOS/components/features/safety/discovery/DiscoveryTab.tsx)
- [tests/safety/safety-discovery-shell-ui.test.tsx](/Users/qin.ye/Documents/Projects/Helix/HelixOS/tests/safety/safety-discovery-shell-ui.test.tsx)

Validation:

- Discovery still renders outside the shared shell chrome.
- Discovery exposes launchpad headings and keeps the candidate queue below that launchpad layer.

Remaining polish:

- Tighten any remaining spacing or density gaps that break parity with the Elicit launchpad model.
- Ensure recents act as explicit re-entry points into an existing living case stage.
- Add the interpreted-query and active-investigation states so Discovery can expand progressively without jumping straight from launchpad to dense operational controls.
- Route inline follow-ups and the right panel through one shared suggestion/context contract instead of local ad hoc UI rules.

### Slice 1A: Discovery Continuation Contract

Status: Planned

Goal:

- Make Discovery behave like a single living investigation surface after query submission.
- Ensure the right panel and follow-up chips are computed from the current case state.
- Keep one interaction grammar that can later extend into Review and Report.

Owning files:

- [components/features/safety/discovery/DiscoveryTab.tsx](/Users/qin.ye/Documents/Projects/Helix/HelixOS/components/features/safety/discovery/DiscoveryTab.tsx)
- [components/features/safety/layout/SafetyTabWorkspace.tsx](/Users/qin.ye/Documents/Projects/Helix/HelixOS/components/features/safety/layout/SafetyTabWorkspace.tsx)
- [components/features/safety/agent/SafetyAgentPanel.tsx](/Users/qin.ye/Documents/Projects/Helix/HelixOS/components/features/safety/agent/SafetyAgentPanel.tsx)
- [tests/safety/discovery-workflow-brief.test.tsx](/Users/qin.ye/Documents/Projects/Helix/HelixOS/tests/safety/discovery-workflow-brief.test.tsx)

Planned changes:

- Add an explicit interpreted-query state between launchpad and active investigation.
- Replace implicit local follow-up heuristics with the action-suggestion contract from [docs/safety-progressive-disclosure-interaction-model.md](/Users/qin.ye/Documents/Projects/Helix/HelixOS/docs/safety-progressive-disclosure-interaction-model.md).
- Replace generic detail-rail assumptions with the right-panel contract from [docs/safety-progressive-disclosure-interaction-model.md](/Users/qin.ye/Documents/Projects/Helix/HelixOS/docs/safety-progressive-disclosure-interaction-model.md).
- Preserve recent-item re-entry as case continuation, not simple signal selection.

Validation:

- Discovery still opens as a launchpad by default.
- Query submission expands into an interpreted case state before dense controls appear.
- Only executable follow-up actions are rendered.
- Recent items reopen the correct case state and repopulate the right panel context.

## Slice 2: Living Case Continuity Layer

Status: Planned

Goal:

- Preserve one case identity across Discovery, Review, and Report.
- Reopen a case at its last meaningful stage from recents, alerts, or deep links.
- Keep stage transitions and active signal context aligned with audit events and existing routing.

Owning files:

- [components/features/safety/layout/SafetyTabWorkspace.tsx](/Users/qin.ye/Documents/Projects/Helix/HelixOS/components/features/safety/layout/SafetyTabWorkspace.tsx)
- Shared state and context components under [components/features/safety](/Users/qin.ye/Documents/Projects/Helix/HelixOS/components/features/safety)
- Existing workspace persistence tests under [tests/safety](/Users/qin.ye/Documents/Projects/Helix/HelixOS/tests/safety)

Planned changes:

- Formalize `Discovery`, `Review`, and `Report` as living-case stages rather than loose sibling tabs.
- Preserve active signal, current case summary, and last meaningful stage through stage switches.
- Ensure recent-item re-entry can land in the correct stage instead of always dropping users into a generic default view.
- Keep the persistent case context layer minimal and stage-aware.

Validation:

- No regression to shared tab routing, case persistence, or audit separation.
- Reopened cases preserve the expected active signal and stage.

## Slice 3: Review Cognitive Zone

Status: Planned

Goal:

- Lead with synthesis and decision support rather than a split operational dashboard.
- Keep evidence inspection, citations, literature screening, extraction steps, and follow-up actions adjacent to the active synthesis block.
- Remove any remaining dashboard-like chrome that dilutes the review task.

Owning files:

- [components/features/safety/review/ReviewValidateTab.tsx](/Users/qin.ye/Documents/Projects/Helix/HelixOS/components/features/safety/review/ReviewValidateTab.tsx)
- Supporting evidence and detail panels under [components/features/safety/evidence](/Users/qin.ye/Documents/Projects/Helix/HelixOS/components/features/safety/evidence) and [components/features/safety/signal](/Users/qin.ye/Documents/Projects/Helix/HelixOS/components/features/safety/signal)
- Existing Safety review-focused tests under [tests/safety](/Users/qin.ye/Documents/Projects/Helix/HelixOS/tests/safety)

Planned changes:

- Pull the current synthesis and evidence surfaces into one dominant review canvas.
- Reduce persistent chrome inside Review and move secondary actions into contextual controls.
- Introduce clearer local zoning for synthesis, citation inspection, reviewer rationale, and evidence workflow steps.
- Keep `Paper sources`, `Abstract screening`, `Recommended abstracts`, `Extraction definition`, and `Extraction results` visible as case-progress controls rather than detached utilities.

Validation:

- Review remains URL and tab-state compatible.
- Evidence and synthesis can be consumed in one working view.
- Reviewer actions remain traceable and do not regress queue behavior.

## Slice 4: Report Dossier Zone

Status: Planned

Goal:

- Reframe Report as the dossier stage of the living case, not a detached report tab.
- Keep visible upstream evidence workflow steps, a stable narrative spine, and localized provenance, share, and export actions.
- Emphasize traceability and reviewer sign-off over decorative summary chrome.

Owning files:

- [components/features/safety/reports/ReportsTab.tsx](/Users/qin.ye/Documents/Projects/Helix/HelixOS/components/features/safety/reports/ReportsTab.tsx)
- [tests/safety/safety-reports-audit.test.tsx](/Users/qin.ye/Documents/Projects/Helix/HelixOS/tests/safety/safety-reports-audit.test.tsx)
- Export and AI assessment surfaces under [components/features/safety/signal](/Users/qin.ye/Documents/Projects/Helix/HelixOS/components/features/safety/signal) and [lib/services/safety](/Users/qin.ye/Documents/Projects/Helix/HelixOS/lib/services/safety)

Planned changes:

- Strengthen report section hierarchy and sidebar orientation.
- Surface evidence workflow stages alongside the narrative output.
- Keep export, share, provenance, and reviewer rationale local to the current dossier context.
- Tighten the report meta layer so the main reading experience remains the narrative and citations, not status chrome.

Validation:

- Reports continue to use the canvas shell.
- Report narrative, citations, and human rationale remain visible in one place.
- Export-oriented UI remains aligned with traceability and audit requirements.

## Slice 5: Shell Simplification And Consistency Pass

Status: Planned

Goal:

- Collapse chrome that does not improve orientation.
- Preserve stage continuity, audit separation, and existing Safety APIs.

Owning files:

- [components/features/safety/layout/SafetyTabWorkspace.tsx](/Users/qin.ye/Documents/Projects/Helix/HelixOS/components/features/safety/layout/SafetyTabWorkspace.tsx)
- Shared agent, audit, and context bar components under [components/features/safety](/Users/qin.ye/Documents/Projects/Helix/HelixOS/components/features/safety)

Validation:

- No regression to shared tab routing, AI audit separation, or real queue actions.

## Execution Order

1. Discovery continuation contract
2. Living case continuity layer
3. Review cognitive zone
4. Report dossier zone
5. Shell simplification and consistency pass
6. Discovery parity polish only if gaps remain after the other slices land

## Focused Validation Matrix

- Discovery: [tests/safety/safety-discovery-shell-ui.test.tsx](/Users/qin.ye/Documents/Projects/Helix/HelixOS/tests/safety/safety-discovery-shell-ui.test.tsx)
- Review: [tests/safety/safety-queue-review-ui.test.tsx](/Users/qin.ye/Documents/Projects/Helix/HelixOS/tests/safety/safety-queue-review-ui.test.tsx)
- Report: [tests/safety/safety-reports-audit.test.tsx](/Users/qin.ye/Documents/Projects/Helix/HelixOS/tests/safety/safety-reports-audit.test.tsx)
- Cross-stage continuity: [tests/safety/safety-workspace-state.test.tsx](/Users/qin.ye/Documents/Projects/Helix/HelixOS/tests/safety/safety-workspace-state.test.tsx)

Recommended narrow run order:

1. `npx vitest run tests/safety/safety-workspace-state.test.tsx`
2. `npx vitest run tests/safety/safety-queue-review-ui.test.tsx`
3. `npx vitest run tests/safety/safety-reports-audit.test.tsx`
4. `npx vitest run tests/safety/safety-discovery-shell-ui.test.tsx`

## Current Progress

- The Elicit workflow report exists in [docs/elicit-end-to-end-workflow-report.md](/Users/qin.ye/Documents/Projects/Helix/HelixOS/docs/elicit-end-to-end-workflow-report.md).
- The 2026-05-12 live signed-in browser addendum in [docs/safety-elicit-ux-refactor-brief.md](/Users/qin.ye/Documents/Projects/Helix/HelixOS/docs/safety-elicit-ux-refactor-brief.md) confirms that a new query now lands in a fully hydrated synthesis-first `/agent/...` workspace with inline citations, `Ran analysis` breadcrumbs, follow-up chips, and a bottom continuation input.
- Discovery now also uses a watchlist-driven multi-source scan intake where progress expands full-width beneath the watchlist and returned PubMed or FAERS findings can be staged directly into the modern `Review & Validate` workspace.
- The Safety PRD now defines the Living Case Workflow in [docs/product/PRD.md](/Users/qin.ye/Documents/Projects/Helix/HelixOS/docs/product/PRD.md).
- Discovery has already been reshaped into the launchpad model and its focused UI test passes.
- The next implementation work should concentrate on shared case continuity, then Review, then Report.

## Implementation Note From Latest Browser Research

The latest live Elicit session sharpens the Discovery and case-transition gold standard:

- Home is still launchpad-first, but it is quieter than earlier summaries implied. The composer plus suggested prompts do most of the work.
- Submit should transition directly from Discovery into a case surface that already contains synthesis, citations, and visible machine-process breadcrumbs.
- Follow-up narrowing should happen inside the same case surface through chips and a continuation input, not by bouncing the user back to Discovery.
- Review and Report should be treated as deeper case stages, but the first post-submit state should already feel like a working evidence artifact rather than a placeholder route.

This means Slice 1A and Slice 2 should bias toward:

- immediate post-submit case hydration
- stacked analysis blocks with adjacent evidence
- explicit next-step chips
- persistent continuation input within the active case