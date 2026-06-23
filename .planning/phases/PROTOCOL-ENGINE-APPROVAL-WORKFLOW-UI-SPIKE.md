# Protocol Engine Approval Workflow UI Spike

Status: Proposed  
Owner: Protocol Engine  
Date: 2026-06-23  
Depends on: Intent Launcher contract, Protocol Editor HITL surfaces

## Objective

Design an approval workflow that:
- Keeps the Intent Launcher as the top-level entry and routing shell.
- Uses generative UI cards as the primary interaction model for approval decisions.
- Preserves deterministic verdict boundaries: UI and agents narrate and stage decisions; domain logic owns final verdicts.

## Existing Baseline We Must Preserve

- Launcher shell and route model already exist in Protocol Engine.
- Protocol Editor already has HITL gates (approve, regenerate, override).
- Agent activity timeline and attribution signatures already render in editor.

Baseline references:
- [app/protocol-engine/page.tsx](app/protocol-engine/page.tsx)
- [components/features/protocol-engine/editor/protocol-editor.tsx](components/features/protocol-engine/editor/protocol-editor.tsx)
- [.planning/phases/LAUNCHER-INTERFACE-CONTRACT.md](.planning/phases/LAUNCHER-INTERFACE-CONTRACT.md)

## UX Principle Alignment

### Intent Launcher Principle

- The launcher remains the single intent intake surface.
- Users type approval intent in the launcher textbox, not in scattered per-panel forms.
- Module dropdown remains the way to switch between fleet, mission, editor, evidence, and version-control.
- Agent chip remains the entry to approval-oriented orchestration.

### Generative UI Principle

- The approval experience is rendered as typed cards generated from state + intent.
- Cards are composable, reorderable by priority, and support explicit action events.
- No hidden side effects: each card action emits an explicit event and visible state transition.

## Proposed Interaction Model

### Primary intents to support in launcher

- Approve pending protocol gates for program X.
- Explain why protocol Y is blocked.
- Prepare review packet for compliance sign-off.
- Show highest-risk pending approvals this week.
- Compare current gate decision with previous approved version.

### Suggested tool routing (from intent classifier)

- gate review, approve, block, sign-off -> editor
- queue, pending, SLA, risk, backlog -> mission
- change history, diff, previous decision -> version-control

## Approval Workspace: Generative Card Set

When an approval intent is submitted, the agent panel should stream a card sequence:

1. Queue Summary Card
- pending gates count
- high-risk gate count
- median age and SLA breach count

2. Risk and Compliance Card
- risk level and rationale
- policy checks status
- missing evidence checklist

3. Candidate Decision Card
- proposed action: approve, request changes, reject
- confidence and supporting signals
- explicit note: recommendation only, final verdict requires confirmation

4. Evidence Trace Card
- linked citations, artifacts, and version anchors
- attribution chain for generated content

5. Action Card
- Approve
- Regenerate recommendation
- Manual override
- Route to compliance reviewer

This card model extends the existing HITL gate panel rather than replacing it.

## Integration Design

### A. Keep launcher shell untouched

- Keep routing contract and launcher ownership exactly as is.
- Do not move conversation state into the launcher shell.
- Keep approval conversational logic in the Protocol Agent panel.

Candidate extension points:
- [app/protocol-engine/page.tsx](app/protocol-engine/page.tsx)
- [components/features/protocol-engine/protocol-agent-panel.tsx](components/features/protocol-engine/protocol-agent-panel.tsx)

### B. Add approval-oriented intent classification

- Extend the local protocol intent classifier to detect approval intents.
- Reuse existing suggested-tool hinting pattern.

Candidate extension point:
- [lib/launcher/local-classifier.ts](lib/launcher/local-classifier.ts)

### C. Add Approval Turn ViewModel

Introduce a typed payload for generative cards in Protocol Agent panel output.

Shape (conceptual):
- turnId
- status
- summary
- cards: queue, risk, recommendation, evidence, action
- actionState: idle, applying, success, error

This keeps rendering deterministic and testable.

### D. Bridge to existing HITL gate events

Map action card events to existing editor gate operations:
- approve -> decideGate approve
- regenerate -> decideGate regenerate
- override -> decideGate override

Integration target:
- [components/features/protocol-engine/editor/protocol-editor.tsx](components/features/protocol-engine/editor/protocol-editor.tsx)

## Deterministic Boundary (Non-negotiable)

- Agents produce recommendations and card narratives.
- Domain services compute policy compliance and gate verdict eligibility.
- UI only renders and emits user-confirmed actions.
- Final status transition is persisted by deterministic domain path.

## Minimal Implementation Slice (Option 1 execution)

Slice 1: Approval intent to card stream
- add approval intent category
- render queue and recommendation cards in agent panel
- no mutation yet

Slice 2: Action card to gate mutation
- wire Approve, Regenerate, Override to existing gate operations
- optimistic UI with rollback on error

Slice 3: Compliance visibility
- add policy check and missing evidence card
- expose signed-by and timestamp badges after action success

Slice 4: Queue and SLA
- mission tool shows pending approvals queue card group
- sort and filter by risk and age

## Acceptance Criteria

- Approval requests can start from launcher free-text intent.
- Suggested tool routing picks editor or mission accurately for approval intents.
- Agent panel renders typed approval card sequence for at least one active protocol.
- Card actions invoke existing gate decisions successfully.
- All actions leave a visible audit trail entry in activity stream.
- Verdict boundary holds: recommendation text cannot directly force status changes.

## Test Plan

Unit tests:
- classifier routes approval intents correctly
- approval card viewmodel renders expected card sequence
- action card events map correctly to gate operation calls

Integration tests:
- launcher intent -> agent panel cards -> approve action -> gate state update
- regenerate and override path produce activity trail entries

Regression checks:
- existing protocol editor behavior remains unchanged when no approval intent is used
- launcher routing contract remains unchanged

## Open Decisions

- Should approval queue be a new tool or remain mission sub-surface?
- Should multi-reviewer sequencing be introduced now or after single-reviewer flow stabilizes?
- Should digital signatures appear in this spike or in the compliance phase immediately after?

## Recommended Next Step

Execute Slice 1 and Slice 2 first in a single implementation phase, then run a focused review for verdict-boundary integrity before adding SLA and multi-reviewer complexity.