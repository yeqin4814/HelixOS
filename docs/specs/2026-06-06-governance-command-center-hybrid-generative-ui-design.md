# Governance Command Center Hybrid Deterministic + Generative UI Design

Date: 2026-06-06
Status: Draft for review
Scope: Governance command center route redesign to Option A (hybrid deterministic + generative)
Primary route: /governance/command-center

## Decision Summary

We are adopting Option A: a deterministic state machine controls flow and compliance boundaries, while generative blocks produce narrative synthesis, alternatives, and explainability.

This replaces heavy dashboard-first interaction with an intent-first progressive workflow.

## Problem Statement

Current governance surfaces are split between dashboard density and cinematic mock interactions. This creates two failures:

1. Decision flow is not explicit and auditable end-to-end.
2. Generative behavior is present visually but not contract-bound to real actions.

Users need a single command-center experience where every decision is:

1. Intention-led
2. Explainable
3. Reversible
4. Audit-traceable

## Goals

1. Replace metric-heavy first impression with intent-first governance workflow.
2. Convert governance decisions into deterministic stages with explicit approval points.
3. Use generative content only within bounded contracts.
4. Persist all decision transitions and rationale for audit.
5. Keep a diagnostics surface available without making it the default flow.

## Non-Goals

1. Rebuilding legacy governance dashboards in this phase.
2. Fully open-ended chat as the primary interaction model.
3. Automatic execution without explicit user confirmation.
4. New policy engines; this phase reuses existing action rails.

## Experience Principles

1. One primary action per stage.
2. Explain before ask: every recommendation shows rationale and policy basis.
3. Show less by default, reveal on intent.
4. Keep irreversible actions visibly gated.
5. Prioritize narrative clarity over widget density.

## Information Architecture

1. /governance/command-center: default command-center flow (new primary)
2. /governance: diagnostics and forensic dashboard (secondary)

## Screen Map (Concrete UI-SPEC)

### S0 - Intent Intake

Purpose: capture user objective and frame the session.

Primary content:

1. Header: Governance Command Center
2. Prompt card: What decision are you trying to make?
3. Suggested intents:
   - Escalate policy risk
   - Approve exception with guardrails
   - Roll back previously executed action
4. Optional free-text intent field

Primary CTA: Continue

Exit criteria:

1. Intent selected or entered
2. Risk domain selected (privacy, quality, access, clinical integrity)

### S1 - Situation Brief (Generated)

Purpose: summarize the current governance state tied to the selected intent.

Primary content:

1. Generated situation narrative (4-7 lines)
2. Deterministic facts strip:
   - affected assets
   - impact radius
   - policy families touched
   - confidence band
3. Expanders:
   - Evidence snapshot
   - Constraint references

Primary CTA: Evaluate options
Secondary CTA: Refine intent

Exit criteria:

1. User confirms situation is accurate enough to proceed

### S2 - Option Set (Generated Under Constraints)

Purpose: present 2-3 constrained options with tradeoffs.

Primary content per option:

1. Option title
2. Predicted outcome
3. Risk tradeoff
4. Time-to-remediate estimate
5. Policy basis references

Controls:

1. Compare options toggle
2. Why this option? expander
3. Show counter-argument expander

Primary CTA: Select option
Secondary CTA: Regenerate options

Exit criteria:

1. Exactly one option selected

### S3 - Resolution Tuning (Deterministic Controls)

Purpose: bounded parameter tuning before execution.

Primary content:

1. Selected option summary
2. Approved deterministic controls (example):
   - anonymization strength
   - temporal quarantine
   - reviewer threshold
3. Generated impact preview updates in real time

Primary CTA: Preview execution plan
Secondary CTA: Back to options

Exit criteria:

1. All required controls resolved
2. No blocking policy constraints

### S4 - Approval Gate

Purpose: explicit human-in-the-loop confirmation.

Primary content:

1. Execution plan summary
2. Generated rationale memo preview
3. Required acknowledgements:
   - I understand downstream impact
   - I confirm policy references reviewed
4. Rollback path shown before confirm

Primary CTA: Execute decision
Secondary CTA: Save as draft

Exit criteria:

1. User confirmation complete
2. No unresolved blockers

### S5 - Outcome + Audit Summary

Purpose: close loop with traceable record.

Primary content:

1. Execution status
2. Generated post-decision summary
3. Deterministic audit identifiers:
   - action id
   - actor
   - timestamp
   - policy references
4. Next actions:
   - Open forensic dashboard
   - Export memo
   - Start new decision

Primary CTA: Open audit trail

Exit criteria:

1. Audit artifact persisted

## Screen Mock (Low-Fidelity)

```text
+--------------------------------------------------------------------------------+
| Governance Command Center                                   Session: GVC-24061 |
+--------------------------------------------------------------------------------+
| INTENT                                                                     (S0) |
| [ Escalate policy risk ] [ Approve exception ] [ Roll back action ]            |
| Free text intent: [______________________________________________]             |
| Domain: [privacy v] [quality v]                                                |
|                                                        [Continue]               |
+--------------------------------------------------------------------------------+

+--------------------------------------------------------------------------------+
| SITUATION BRIEF                                                            (S1) |
| "A cross-region PII overlap was detected in oncology claims exports..."       |
| Facts: Assets 12 | Impact High | Policies HIPAA-12, INTL-4 | Confidence 0.82  |
| [Evidence snapshot v] [Constraint refs v]                                      |
|                                  [Refine intent] [Evaluate options]            |
+--------------------------------------------------------------------------------+

+--------------------------------------------------------------------------------+
| OPTION SET                                                                 (S2) |
| (A) Quarantine + redact now      Risk: low  Cost: med  ETA: 2h                 |
| (B) Temporary exception           Risk: med  Cost: low  ETA: 20m                |
| (C) Partial rollback             Risk: low  Cost: high ETA: 6h                 |
| [Compare] [Why this?] [Counter-argument]                                       |
|                               [Regenerate options] [Select option]             |
+--------------------------------------------------------------------------------+

+--------------------------------------------------------------------------------+
| RESOLUTION TUNING                                                          (S3) |
| anonymization strength [====|-----] 72                                         |
| temporal quarantine   [===|-------] 18h                                        |
| reviewer threshold    [==|--------] 2                                           |
| Preview: "Expected policy breach probability drops from 0.31 to 0.07"         |
|                                 [Back to options] [Preview execution plan]      |
+--------------------------------------------------------------------------------+
```

## Deterministic State Machine

```mermaid
stateDiagram-v2
  [*] --> intent_intake
  intent_intake --> situation_brief: intent_submitted
  situation_brief --> option_set: brief_confirmed
  option_set --> resolution_tuning: option_selected
  resolution_tuning --> approval_gate: controls_valid
  approval_gate --> outcome_summary: execution_confirmed
  approval_gate --> resolution_tuning: edit_requested
  option_set --> situation_brief: intent_refined
  outcome_summary --> [*]
```

State invariants:

1. No transition skips approval_gate before execution.
2. Every transition writes an audit event.
3. Generative output cannot mutate deterministic controls directly.

## Component Contracts

1. CommandCenterShell
   - owns session id, global stage, left rail timeline
2. IntentIntakePanel
   - emits intent payload
3. SituationBriefPanel
   - reads generated brief + deterministic facts
4. OptionSetPanel
   - reads generated option list, emits selected option id
5. ResolutionTuningPanel
   - deterministic control widgets, emits control deltas
6. ApprovalGatePanel
   - acknowledgement checks + execute action trigger
7. OutcomeSummaryPanel
   - result + audit summary + export
8. ExplainabilityDrawer
   - rationale, dissent, policy references

## Generative Contracts

### Contract G1: Situation Brief

Input:

1. intent payload
2. live governance signals
3. policy references

Output schema:

1. narrative: string (120-320 chars)
2. confidence: number (0-1)
3. top_risks: string[] (<=3)
4. evidence_refs: string[]

### Contract G2: Option Generation

Input:

1. normalized intent
2. constraints
3. current control bounds

Output schema:

1. options: array (2-3)
2. each option:
   - id
   - title
   - summary
   - predicted_outcome
   - tradeoffs
   - policy_basis

### Contract G3: Rationale Memo

Input:

1. selected option
2. final control values
3. execution result

Output schema:

1. decision_summary
2. why_selected
3. rejected_alternatives
4. rollback_plan

Guardrails:

1. No generation of executable commands.
2. No policy references outside retrieved corpus.
3. Missing evidence must produce explicit uncertainty notice.

## Action Rail Integration

Reuse existing governance action layer and extend with:

1. simulateGovernanceResolutionAction
2. explainGovernanceDecisionAction
3. executeGovernanceDecisionAction
4. getGovernanceDecisionAuditAction

Execution rule:

1. only executeGovernanceDecisionAction can mutate state
2. it is callable only from approval_gate with confirmed acknowledgements

## Error and Empty-State Design

1. No live events:
   - show calm baseline + suggest sample intents
2. Low-confidence generation:
   - show confidence warning and force evidence review before proceeding
3. Execution failure:
   - keep full staged context, show retry and fallback rollback options

## Accessibility and Interaction Rules

1. Full keyboard support across stages and drawers.
2. Focus should move to stage heading after each transition.
3. All critical status changes announced via aria-live.
4. Motion-reduce variants for all transitions.

## Analytics and Audit Events

Event set:

1. governance.intent_submitted
2. governance.brief_confirmed
3. governance.option_selected
4. governance.controls_updated
5. governance.approval_confirmed
6. governance.execution_completed
7. governance.execution_failed

Minimum event fields:

1. session_id
2. actor_id
3. stage
4. intent_type
5. selected_option_id
6. confidence
7. policy_refs
8. timestamp

## Acceptance Criteria

1. User can complete a governance decision in <=6 deterministic stages.
2. Every executed decision has a generated memo plus deterministic audit id.
3. No execution occurs without explicit approval gate confirmation.
4. Options are explainable with policy references and tradeoff summaries.
5. Diagnostics dashboard remains available but is not the default first interaction.

## Open Questions

1. Should free-text intent be mandatory or optional when a suggested intent is chosen?
2. Which confidence threshold should trigger mandatory evidence review?
3. Should saved drafts be resumable across user sessions in phase 1?

## Rollout Plan (Design-Level)

1. Phase A: state-machine shell + intent and approval scaffolding
2. Phase B: generative contracts for brief/options/rationale
3. Phase C: action rail integration and audit event hardening
4. Phase D: make /governance/command-center primary entry, keep /governance for forensics
