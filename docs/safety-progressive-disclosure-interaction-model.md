# Safety Progressive-Disclosure Interaction Model

This document translates the signed-in Elicit findings into a concrete Helix Safety interaction model for the current Discovery workspace.

The goal is to make Safety Discovery behave like a durable investigation launcher and continuation surface, while defining the right-panel and action-suggestion contracts that can later extend into Review and Report.

## Outcome

Helix Safety should behave as a living case workflow with these operating rules:

- one default entry surface for start and resume
- one active investigation context at a time
- one primary next move plus up to two secondary moves from the current evidence state
- one right panel that explains why the workspace is in its current state and what should happen next

## Discovery Interaction Model

### Default state: start or resume

Discovery opens as a launchpad, not as a candidate grid.

The default layout is:

1. A single query composer with one output-type selector and one template selector.
2. A `Workflows` strip that frames the three forward paths: `Discovery`, `Review`, and `Report`.
3. A `Tools` strip for utility actions such as literature search, source chat, and extraction.
4. A `Recents` strip that reopens the last meaningful workspace state for an existing case.
5. No persistent evidence queue or right-panel detail state until a user starts or resumes work.

This keeps the first decision simple: start new work or resume existing work.

### Query submission: interpret before expanding

When the user submits a query, Discovery should not immediately open every downstream control.

Instead, the workspace should resolve the query into a short interpretation layer:

- inferred investigation type
- likely sources in scope
- target product or cohort if recognized
- the next best executable move

That interpretation layer becomes the handoff between the composer and the operational workspace.

### Active investigation state

After a query resolves, Discovery expands into a working surface with three zones:

1. Center column: active synthesis block, query summary, and current case outputs.
2. Inline continuation rail: 2-3 executable follow-up actions derived from the evidence state.
3. Right panel: live workflow context for source scope, reasoning step, recommended move, and constraints.

The key rule is that the center column remains synthesis-first. The user should see the answer, the case summary, or the active investigation output before seeing secondary controls.

### Resume behavior

Recent items are not history cards. They are resumable case-entry points.

Reopening a recent case should restore:

- the last meaningful stage
- the active signal or focus object
- the last synthesis state
- the right-panel context tied to that state
- the still-valid next actions for that case

## Progressive-Disclosure Rules

These rules should govern Safety Discovery and later carry into Review and Report.

### Rule 1: one primary action

Each state exposes one obvious next move. Secondary actions are allowed, but they must sit below the primary action in hierarchy and visual emphasis.

### Rule 2: only executable actions

Do not show a follow-up chip unless the user can execute it in the current workspace, with the current role, and with the current case data.

If an action depends on missing prerequisites, express it as a constraint in the right panel instead of a clickable suggestion.

### Rule 3: evidence changes the next actions

Suggested actions must be computed from evidence state, not from a static workflow menu.

Examples:

- sparse literature plus strong FAERS cluster: `Pull literature support`
- mixed evidence with signal candidate: `Open review zone`
- validated evidence set: `Draft safety report`

### Rule 4: details are contextual, not global

Evidence inspection, source coverage, gaps, rationale, and downstream recommendations belong to the current synthesis block and the right panel. They should not live as always-on dashboard chrome.

### Rule 5: stage continuity beats route novelty

The user should feel that they are advancing one living case, not bouncing between separate products.

## Safety Discovery State Model

### State A: launchpad

Visible:

- composer
- workflow selector
- template selector
- recents
- suggested starting prompts

Hidden:

- candidate detail panel
- evidence queue detail rail
- diagnostic clutter
- report or review scaffolding

### State B: interpreted query

Visible:

- composer with the submitted query
- query interpretation summary
- source scope preview
- one primary next move
- up to two secondary follow-ups
- right panel in `intent` mode

Hidden:

- deep evidence inspection unless evidence has already been gathered

### State C: active investigation

Visible:

- synthesis or case summary
- execution trace for the current investigation step
- cited sources or source coverage summary
- follow-up actions
- right panel in `case` mode

Hidden:

- unrelated workspace tools
- inactive downstream stage chrome

### State D: handoff-ready

Visible:

- investigation summary
- review or report readiness signal
- one promoted handoff action
- right panel in `handoff` mode

Hidden:

- exploratory actions that would reset the case without reason

## Right-Panel Contract

The right panel is a workflow context surface, not a generic details sidebar.

It answers four questions at all times:

1. What is the system doing right now?
2. What evidence or sources are in scope?
3. What is the next recommended move?
4. What constraints or missing prerequisites matter?

### Panel modes

The panel has three modes for Discovery:

- `intent`: query interpreted, action not yet started
- `case`: active investigation in progress or complete
- `handoff`: enough evidence exists to move into Review or Report

### Type contract

```ts
type SafetyPanelMode = 'intent' | 'case' | 'handoff'

interface SafetyWorkspaceConstraint {
  id: string
  label: string
  severity: 'info' | 'warning' | 'blocking'
  detail: string
}

interface SafetySourceScopeItem {
  id: string
  label: string
  kind: 'faers' | 'literature' | 'internal-case' | 'label' | 'rwd' | 'agent'
  status: 'planned' | 'active' | 'complete' | 'unavailable'
  detail?: string
}

interface SafetySuggestedMove {
  id: string
  title: string
  rationale: string
  kind: 'continue' | 'inspect' | 'handoff'
  targetStage?: 'discovery' | 'review' | 'report'
  enabled: boolean
  disabledReason?: string
}

interface SafetyRightPanelContract {
  mode: SafetyPanelMode
  caseId?: string
  heading: string
  summary: string
  reasoningStep: string
  sourceScope: SafetySourceScopeItem[]
  recommendedMove: SafetySuggestedMove
  secondaryMoves: SafetySuggestedMove[]
  constraints: SafetyWorkspaceConstraint[]
  auditNote?: string
}
```

### Rendering rules

- `heading` and `summary` are always visible.
- `reasoningStep` uses plain language such as `Interpreting signal intent`, `Reading FAERS and literature`, or `Ready for reviewer validation`.
- `sourceScope` is compact and scannable.
- `recommendedMove` is always singular.
- `secondaryMoves` must contain no more than two items.
- `constraints` are visible only when they materially affect the next decision.

## Action-Suggestion Contract

Action suggestions are how the workspace stays in motion without expanding the whole application.

They are not global shortcuts. They are generated from the current case state.

### Type contract

```ts
type SafetySuggestedActionSurface = 'inline-followups' | 'right-panel' | 'resume-card'

interface SafetySuggestedActionContract {
  id: string
  title: string
  detail: string
  surface: SafetySuggestedActionSurface
  emphasis: 'primary' | 'secondary'
  actionType: 'continue-investigation' | 'inspect-evidence' | 'open-review' | 'open-report' | 'resume-case'
  executable: boolean
  targetCaseId?: string
  targetSignalId?: string
  targetStage?: 'discovery' | 'review' | 'report'
  telemetryEvent: string
}
```

### Generation rules

- exactly one `primary` action per active case state
- zero to two `secondary` actions
- no action duplication across inline suggestions and the right panel
- `resume-case` actions are reserved for Recents cards
- `open-review` and `open-report` only appear when the case is actually handoff-ready

### Discovery examples

#### Early signal scan

- Primary: `Pull literature support`
- Secondary: `Inspect FAERS cluster`
- Secondary: `Keep monitoring this product`

#### Mixed evidence, candidate stabilized

- Primary: `Open review zone`
- Secondary: `Inspect supporting sources`
- Secondary: `Draft reviewer rationale`

#### Evidence set already validated

- Primary: `Draft safety report`
- Secondary: `Return to review evidence`

## Mapping To Current Safety Components

These contracts map onto the shipped Safety workspace like this:

- `DiscoveryTab` owns launchpad state, interpreted query state, inline follow-up rendering, and recent-case reopening.
- `SafetyTabWorkspace` owns stage continuity and preserves the active case across Discovery, Review, and Report.
- `SafetyContextBar` should stay minimal and orient the user to case and stage, not replace the right panel.
- `SafetyAgentPanel` should evolve from a general chat surface into a stage-aware case continuation surface when used inside Discovery.

## Discovery Acceptance Criteria

The Discovery workspace is aligned with this model when all of the following are true:

- the default state is start-or-resume, not queue-first
- the first post-query expansion shows intent interpretation before dense evidence controls
- recent items reopen a meaningful case state instead of a generic shell
- follow-up actions are state-derived and executable
- the right panel explains current reasoning, source scope, next move, and constraints without duplicating center-column content

## Next Expansion Path

Once this model is stable in Discovery, the same contracts should be specialized rather than replaced:

- Review: keep `recommendedMove`, but reinterpret it around synthesis validation and human rationale
- Report: keep `recommendedMove`, but reinterpret it around narrative assembly, provenance review, sharing, and export

That preserves one interaction grammar across the living case workflow instead of inventing a new panel and suggestion system for each stage.