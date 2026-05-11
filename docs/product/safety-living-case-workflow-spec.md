# Safety Living Case Workflow Spec

Date: 2026-05-10

This specification translates the Elicit typed-query findings into a concrete Helix Safety workflow model.

It is intended to sit above the current interaction-model and implementation-plan docs by answering two questions:

1. What workflow shell should Helix expose after the user submits a query?
2. Which Helix Safety stages should behave like Elicit's `Research agent`, `Report`, and `Find papers` modes?

Related references:

- `docs/elicit-end-to-end-workflow-report.md`
- `docs/safety-progressive-disclosure-interaction-model.md`
- `docs/product/safety-elicit-design-patterns.md`

## Problem Statement

Safety Discovery has been improving toward a progressive-disclosure model, but the product contract was still missing one critical layer: a workflow-shell decision model.

The typed-query audit of Elicit showed that the product does not reveal complexity progressively for its own sake. Instead, it stays quiet until the user commits, then it reveals only the workflow shell appropriate to the selected mode and the current evidence state.

Helix Safety currently risks blending too many layers together:

- launchpad choices
- interpreted-query scaffolding
- active investigation controls
- notebook-style evidence review
- dossier/report construction

When these layers coexist in one surface, the user sees interface motion without clear investigative motion.

## Solution

Helix Safety should adopt a Living Case Workflow with four operating rules:

1. The pre-submit surface stays inert except for mode selection, template selection, and submit readiness.
2. The first workflow shell is chosen after submit, not before submit.
3. Each workflow shell has a distinct job and should not impersonate the others.
4. Recents reopen a living case at its last meaningful stage rather than dropping the user into a generic default view.

This yields a mode-to-stage mapping aligned with the observed Elicit behavior:

| Elicit pattern | Helix stage | Primary job |
| --- | --- | --- |
| `Research agent` | `Discovery` | Synthesis-first signal investigation |
| `Find papers` plus in-context chat | `Review` | Evidence workspace with notebook-like inspection and synthesis |
| `Report` | `Report` | Rigor-gated dossier build and traceable narrative output |

## Workflow Model

### 1. Entry state: one quiet launch surface

The default Safety state should remain a compact start-or-resume launcher.

Visible:

- single query composer
- output-type selector
- template selector
- attach control if available
- resumable recent cases
- lightweight suggested starts based on current work

Not visible:

- interpreted query summaries
- recommended next moves
- evidence queues
- right-panel reasoning chrome
- report or review scaffolding

Typing only enables submit. It should not trigger interpretation UI, next-step chips, or contextual sidebars.

### 2. Post-submit shell selection

After submit, Helix should choose a workflow shell based on mode and query shape.

#### Shell A: Direct investigation shell

This is the default branch for `Discovery` and is the closest analogue to Elicit's `Research agent`.

It should be used when the user is trying to move a signal-detection task forward immediately.

Examples:

- `spironolactone`
- `spironolactone adverse events`
- `semaglutide pancreatitis signal`

Behavior:

- simple product or drug-name queries route directly into multi-source scanning
- richer queries still remain action-first, with one primary move and deferred secondary options
- the center column leads with the current synthesis or scan result
- the right panel explains source scope, reasoning step, recommended move, and constraints
- the left launch chrome should mute once active work begins

This shell is for investigation momentum, not for workflow explanation.

#### Shell B: Evidence workspace shell

This shell should define `Review` and corresponds most closely to Elicit's `Find papers` workspace, including its in-context answer and `Chat with papers` continuation behavior.

Behavior:

- evidence table or queue is visible because the user is explicitly evaluating sources
- synthesis can appear inside the workspace, but evidence inspection remains primary
- filtering, source coverage, citation inspection, and reviewer judgments stay local to the active evidence set
- next actions arise from the accepted evidence state, not from a global workflow menu

This shell is for adjudication and source-backed reasoning.

#### Shell C: Dossier build shell

This shell should define `Report` and follows the observed Elicit `Report` behavior.

Behavior:

- after submit, the user passes through a scope-and-rigor checkpoint
- the system may suggest missing dimensions such as population, comparator, outcome, dose, or monitoring frame
- the user selects an effort or rigor profile before the dossier build begins
- the downstream report page behaves like a traceable build artifact with visible steps, source state, and share/export affordances

This shell is for formalized output generation, not for exploratory work.

### 3. Resume model

Recents are not passive history. They are case continuation points.

Reopening a recent case should restore:

- last meaningful stage
- current product or signal focus
- current synthesis state or evidence workspace state
- current right-panel context
- valid next actions for that state

### 4. Constraints model

If an action cannot be executed, it should not appear as a suggested move.

Instead, the user should see the blocking condition as a constraint in the active workflow context, such as:

- missing literature coverage
- unavailable FAERS data slice
- insufficient evidence for handoff
- role-based permission limits

## Helix Flow Mapping

### Discovery

Discovery should behave like a `Research agent`-style signal investigation shell.

Design rules:

- plain drug or product queries go directly to scan mode
- richer analytical prompts remain in the same shell, but still lead with one action instead of many controls
- evidence-derived follow-up actions stay adjacent to the synthesis result
- the right panel carries workflow context, not duplicate content

### Review

Review should behave like a `Find papers`-style evidence workspace with notebook characteristics.

Design rules:

- the accepted evidence set is the main object, not the launchpad
- queue, filter, and relevance operations are first-class here
- synthesis is available in-context, but does not replace the evidence workspace
- reviewer judgments, citations, and provenance stay adjacent to the active evidence slice

### Report

Report should behave like an Elicit `Report` build surface.

Design rules:

- report creation is explicit, not ambient
- the user may be asked to refine rigor before generation begins
- the report artifact shows build status, source coverage, methods, and narrative output as one traceable dossier
- share/export actions belong to this shell rather than polluting Discovery or Review

## User Stories

1. As a PV scientist, I want the Discovery entry surface to stay simple until I submit a query, so that I can start work without parsing premature scaffolding.
2. As a PV scientist, I want a plain product query to launch scanning directly, so that the most common signal-detection task starts with one action.
3. As a PV scientist, I want richer Discovery prompts to remain action-first, so that analytical depth does not create interface sprawl.
4. As a PV scientist, I want the current synthesis result to lead the active Discovery view, so that I can judge signal direction before choosing another step.
5. As a PV scientist, I want follow-up actions to reflect the current evidence state, so that the workspace keeps moving the case forward.
6. As a PV scientist, I want blocked actions to appear as constraints instead of disabled suggestions, so that I understand why the case cannot advance.
7. As a reviewer, I want Review to open as an evidence workspace rather than a launchpad, so that I can inspect literature, judgments, and provenance where the work actually happens.
8. As a reviewer, I want synthesis to appear inside the evidence workspace, so that summaries stay grounded in the accepted evidence set.
9. As a reviewer, I want to reopen a case at its last meaningful stage, so that I can continue work instead of reconstructing context.
10. As a report author, I want Report generation to use an explicit rigor checkpoint, so that dossier depth matches the question and time budget.
11. As a report author, I want the report stage to expose methods, source state, and export actions together, so that the dossier is traceable and shareable.
12. As a PV admin, I want stage-specific shells instead of one blended dashboard, so that users see the right controls for the job they are performing.
13. As a compliance stakeholder, I want the case to preserve stage continuity across Discovery, Review, and Report, so that the workflow remains auditable end to end.
14. As a read-only collaborator, I want shared cases to open in their last meaningful state, so that I can understand the case without navigating multiple modules manually.
15. As a product team, I want a single workflow-shell model across Safety, so that future UI changes remain consistent with the living-case interaction contract.

## Implementation Decisions

- The workflow model distinguishes between `entry`, `direct investigation`, `evidence workspace`, and `dossier build` states.
- Discovery remains the default start-or-resume route, but it should stop behaving like a mixed shell once active work begins.
- Simple drug-name or product-name prompts should route directly into scanning without pre-submit interpretation UI.
- Richer Discovery prompts may still use an interpreted-query layer, but that layer must lead with one recommended move and keep secondary moves deferred.
- Review should be the notebook-like evidence workspace for literature, queue inspection, and reviewer judgment.
- Report should own rigor selection, long-running build steps, narrative assembly, provenance review, and export/share controls.
- Recents should restore the last meaningful stage and context of a living case, not merely reopen a route.
- The right panel remains a workflow-context surface across stages, but its content should change by shell rather than appearing as permanent generic chrome.
- Actions should be suggested only when executable; otherwise the system should render the dependency as a workflow constraint.
- Stage continuity should be preserved across tab switches, recents, and deep links.

## Testing Decisions

- Good tests should validate stage behavior, visible user affordances, and resume semantics rather than internal state wiring.
- Discovery tests should cover the inert entry state, direct-scan routing for plain product queries, primary-first interpreted actions for richer prompts, and active-work chrome reduction.
- Review tests should cover evidence-workspace behavior, source-backed synthesis visibility, and contextual review actions.
- Report tests should cover the rigor checkpoint, downstream artifact state, and traceability/export affordances.
- Cross-stage tests should cover recent-item re-entry, last-meaningful-stage restoration, and case continuity across Discovery, Review, and Report.
- Existing Safety UI tests should remain the prior art for focused behavior checks, with narrow Vitest runs preferred over broad watch-mode commands.

## Out of Scope

- Replacing the global Helix OS shell for the Safety module.
- Reworking underlying PV data models, detection algorithms, or audit schemas solely to support this interaction contract.
- Replicating Elicit feature-for-feature outside the workflows that materially improve Safety signal detection, review, and reporting.
- Introducing new monetization, plan-tier, or permission models beyond the existing Safety roles and constraints behavior.

## Further Notes

- The typed-query audit changed the design interpretation materially: progressive disclosure should mean delaying shell selection until submit, then revealing the smallest workflow surface that advances the case.
- This specification should govern future updates to the Safety interaction model, implementation plan, and PRD language wherever they still describe queue-first or blended-shell behavior.