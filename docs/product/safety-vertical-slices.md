# Safety Vertical Slices

## 1. Purpose

This document breaks the Safety MVP into thin, demonstrable implementation slices that can be planned and executed incrementally inside GSD.

## 2. Slice Sequence

### Slice 0: Foundation Contracts

Outcome:

- Safety route exists.
- PV roles exist.
- Safety domain tables and repositories exist.
- Auth-gated Safety APIs can return seeded or empty-state payloads.

Primary artifacts:

- domain entities and repository contracts
- safety DB tables
- `app/safety/page.tsx`
- `app/api/safety/signals/route.ts`

### Slice 1: FAERS Import to Candidate Queue

Outcome:

- operator can run or inspect an import
- completed import produces a source version record
- candidate signals are created from configured rules
- queue displays product, event, metric summary, state, and assignee

Primary artifacts:

- import service
- detection service
- signal list API
- queue table UI

### Slice 2: Signal Detail and Reviewer Decision

Outcome:

- reviewer opens a signal
- evidence, notes, and audit history are visible in one workspace
- reviewer can assign, add rationale, and transition state
- transition emits immutable audit event

Primary artifacts:

- signal detail API
- transition API
- notes and transitions persistence
- split-pane signal workspace

### Slice 3: Literature Monitoring and Evidence-Linked Drafts

Outcome:

- PubMed/PMC results attach to configured drug-event pairs
- reviewer can accept or reject literature relevance
- AI draft summary cites source evidence
- reviewer can see machine text vs human text clearly

Primary artifacts:

- literature monitor service
- signal literature evidence model
- draft summary service
- citation and provenance UI

### Slice 4: Reviewer Export and Admin Hardening

Outcome:

- reviewer can export PDF or DOCX package
- admin can configure monitored products, events, thresholds, and cadence
- import failures and missing-citation issues are diagnosable
- pilot launch gates can be measured from system events

Primary artifacts:

- export service
- config screens
- diagnostics and audit completeness checks

## 3. GSD Phase Mapping

- Phase 8: Foundation Contracts and Route Shell
- Phase 9: FAERS Import and Candidate Queue
- Phase 10: Signal Review, Literature, and AI Traceability
- Phase 11: Exports, Administration, and Pilot Hardening

## 4. Recommended First Execution Order

1. Build Phase 8 completely.
2. Execute Slice 1 early in Phase 9 so the queue exists with real inputs.
3. Do not start export work before signal transitions and audit events are stable.
