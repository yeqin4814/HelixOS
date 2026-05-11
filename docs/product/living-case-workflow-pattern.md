# Living Case Workflow Pattern

Date: 2026-05-10

This document generalizes the Safety Living Case work into a reusable workflow pattern for Helix surfaces that manage one durable investigation, decision thread, or evidence-backed case over time.

Primary source inputs:

- `docs/elicit-end-to-end-workflow-report.md`
- `docs/product/safety-living-case-workflow-spec.md`
- `.planning/phases/12-safety-agent-workflow-ui/12-LEARNINGS.md`

## Why This Pattern Exists

Some Helix workflows are not best served by a flat dashboard, a single chat surface, or a queue-only review screen.

They share a different shape:

- the user starts from a question or case
- the product must choose the right working shell after commitment
- the case survives across multiple stages
- evidence, reasoning, and output must stay traceable

The Living Case Workflow pattern is for those products.

## Pattern Summary

The pattern has six core rules:

1. Start from a quiet launch surface.
2. Choose the working shell after submit or resume, not before.
3. Keep one durable case or focus object active at a time.
4. Expose one primary next move plus a small number of secondary moves.
5. Show constraints instead of dead or misleading actions.
6. Reopen recent work at the last meaningful stage, not at a generic default route.

## When To Use It

Use this pattern when all of the following are true:

- the product has an explicit start-or-resume moment
- work unfolds across distinct stages with different cognitive demands
- the same case or artifact moves across those stages
- evidence, rationale, or provenance must remain visible across the flow
- the user should feel they are advancing one thing, not bouncing between tools

Good fits:

- Safety signal investigation
- Insight Center decision workflows
- evidence-backed research and memo assembly
- regulatory or review-oriented dossier generation

Poor fits:

- simple CRUD dashboards
- single-step utilities
- products where there is no durable case identity

## Core Anatomy

### 1. Quiet launcher

The default entry surface should be compact and non-committal.

Visible:

- a single composer or start control
- workflow or mode selection
- template selection if applicable
- recent resumable cases
- suggested starting points

Not visible:

- evidence queues
- heavy context rails
- stage-specific control clutter
- report scaffolding

Goal:

- let the user start or resume work without parsing the entire application first

### 2. Commit-time shell selection

The product chooses the next shell only after the user commits via submit, selection, or resume.

The shell decision should be based on:

- chosen mode
- query shape
- current evidence state
- permissions or role constraints

This is the key progressive-disclosure move: the product reveals the right surface after commitment, not a staged preview of every possible surface before commitment.

### 3. Direct investigation shell

This shell is used when the user is trying to move the case forward immediately.

Characteristics:

- synthesis or current output leads the center column
- one primary next move is emphasized
- secondary moves are deferred and limited
- context rail explains source scope, reasoning step, and constraints

Use it for:

- signal scans
- opportunity investigation
- rapid case framing
- early-stage query execution

### 4. Evidence workspace shell

This shell is used when the main job is to inspect, accept, reject, compare, or synthesize sources.

Characteristics:

- evidence queue or table is first-class
- synthesis stays in-context, not detached
- judgments, citations, and provenance remain local to the active evidence set
- next actions arise from accepted evidence state

Use it for:

- literature review
- evidence adjudication
- reviewer validation
- exact-quote inspection and screening

### 5. Dossier build shell

This shell is used when the case is being converted into a structured output.

Characteristics:

- explicit scope or rigor checkpoint before generation
- visible build steps, methods, source state, and provenance
- share/export actions are local to the build surface
- narrative output behaves like a traceable artifact, not an ambient preview

Use it for:

- executive memos
- reviewer-ready narratives
- regulatory packets
- structured decision briefs

### 6. Resume semantics

Recent items should reopen:

- the last meaningful stage
- the active object or focus item
- the current synthesis state
- the correct context rail content
- still-valid next actions

Resuming should feel like continuing a case, not reopening a route.

## Interaction Contracts

### Primary action rule

Each active case state exposes one obvious next move.

Allowed:

- one primary action
- zero to two secondary actions

Avoid:

- broad action menus presented as equal choices
- duplicating the same action in multiple locations

### Constraint rule

If an action cannot execute, do not render it as a suggestion.

Render the dependency as a constraint instead, for example:

- missing evidence coverage
- unavailable data slice
- insufficient rigor for handoff
- permission limits

### Context rail rule

The context rail is not a generic detail sidebar.

It should answer four questions:

1. What is happening now?
2. What evidence or sources are in scope?
3. What is the next recommended move?
4. What is blocking or constraining progress?

## Implementation Checklist

Before shipping this pattern in a new surface, confirm:

- the entry state is materially quieter than active work states
- shell choice is deferred until submit or resume
- the active case survives stage changes
- suggested actions are derived from case state, not from a static menu
- recent items reopen meaningful stage state
- the context rail changes with the shell instead of staying generic
- tests validate visible behavior and resume semantics, not only local state wiring

## Applying The Pattern To Safety

Safety already provides the clearest current reference:

- Launcher: compact start/resume Discovery surface
- Direct investigation: Discovery after submit
- Evidence workspace: Review
- Dossier build: Report

Reference docs:

- `docs/product/safety-living-case-workflow-spec.md`
- `docs/safety-progressive-disclosure-interaction-model.md`

## Applying The Pattern To Insight Center

Insight Center is a strong candidate for the same pattern, but with different domain objects.

Recommended mapping:

- Quiet launcher: choose workflow, zone, or reopen a recent decision thread
- Direct investigation shell: initial signal or business/clinical question framing
- Evidence workspace shell: evidence drill-in, comparisons, memo inputs, and source-backed synthesis
- Dossier build shell: executive brief, operating memo, or decision packet assembly

Practical guidance for Insight Center:

- do not start from a dense zone dashboard once a case is active
- let the center column lead with the active question or synthesis result
- treat the selected signal, dossier, or memo target as the durable focus object
- let business and clinical zones specialize the shell content, not replace the shell grammar

This keeps Insight Center coherent even as it spans different domains.

## Failure Modes To Avoid

Avoid these anti-patterns when adopting the model:

- blending launcher, review, and reporting controls into one always-on canvas
- using progressive disclosure to mean “hide some controls until later” without changing the shell
- reopening recents at a generic landing page instead of the correct stage
- rendering blocked actions as visible but dead suggestions
- letting the context rail duplicate the center-column content instead of advancing it

## Short Version

The Living Case Workflow pattern says:

- stay quiet before commitment
- choose the right shell after commitment
- keep one case active across stages
- lead with the next real move
- preserve evidence and provenance throughout
- resume where the work actually left off

That is the reusable pattern Safety has now surfaced, and it is the right abstraction to carry into future Investigation-heavy Helix products, including Insight Center.