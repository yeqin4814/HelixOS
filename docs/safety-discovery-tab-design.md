# Safety Module Discovery Tab Design

Status: Historical design brief. The shipped Discovery experience now uses a launchpad-first living-case workflow plus a watchlist-driven multi-source scan surface. Treat this file as background rationale only.

Current sources of truth:

- `docs/product/safety-living-case-workflow-spec.md`
- `docs/safety-elicit-implementation-plan.md`
- `docs/product/safety-elicit-design-patterns.md`

Notable shipped differences from this early brief:

- Discovery no longer behaves like a dense three-zone surveillance dashboard by default.
- Watchlist and scan controls live in the Discovery operational area, but scan progress and returned results expand into a full-width intake surface beneath them.
- Returned PubMed and FAERS results can be staged into `Review & Validate` through the `Scan intake` workflow instead of only selecting a legacy candidate row.
- Review routing now clears stale signal context when a staged scan item does not map to an existing candidate.

## Intent

The new Discovery tab should stop feeling like a staged dashboard and instead behave like a continuous surveillance workspace for PV scientists.

The tab should answer one question immediately:

**What new safety evidence exists for the drugs I am monitoring, and what should I do next?**

This design keeps the left-side Safety workflow navigation already introduced in the shell, but redesigns the Discovery center pane into an evidence-first workbench inspired by Elicit's structured research flow.

## Core Design Principle

Discovery is not a feature menu.

Discovery is the live working surface where a PV scientist:

- manages the monitored watchlist
- triggers or schedules surveillance scans
- reviews ranked signal candidates
- understands why each candidate was surfaced
- decides which candidates should move into Review & Validate

## Layout

The Discovery tab should use a three-zone layout inside the existing Safety shell.

### 1. Top strip: surveillance context

This replaces the current feeling of separate step cards.

Contents:

- primary title: active surveillance question or monitored cohort label
- subtext: source freshness, scan cadence, and watchlist size
- inline actions: `Add drug`, `Scan now`, `Edit cadence`
- status chips: `FAERS live`, `PubMed live`, `Last scan 2h ago`

Example title states:

- `Monitoring emerging safety evidence for semaglutide`
- `Monitoring 8 active products for new signal candidates`

Example subtext:

- `8 active products · FAERS + PubMed + connected sources · Weekly scheduled scan`

### 2. Main center: ranked candidate workspace

This is the primary body of the tab.

It should be a dense, sortable result surface rather than stacked marketing-style cards.

Preferred structure:

- toolbar row
- ranked candidate list or table
- inline scan and filter feedback

Toolbar contents:

- search input
- filter chips: `All`, `New`, `High confidence`, `Needs evidence`, `Literature-backed`
- sort: `Highest confidence`, `Most recent`, `Most literature`, `Seriousness`
- optional toggle: `Show only unreviewed`

Candidate row fields:

- product
- event
- confidence score
- signal rationale summary
- source provenance chips
- literature count
- FAERS signal indicator
- status: `new`, `triage ready`, `needs evidence`, `sent to review`
- last updated timestamp

Each row should expose a one-line reason, for example:

- `Surfaced due to FAERS disproportionality and 3 new literature matches`
- `Confidence increased after serious case cluster detected`
- `Literature support present, but no recent FAERS change`

### 3. Right rail: selected candidate evidence panel

The right side should explain why the selected item exists.

Contents:

- concise signal summary
- confidence breakdown
- provenance block
- evidence excerpts
- gaps or missing evidence
- immediate actions

Immediate actions:

- `Open review`
- `Keep monitoring`
- `Request more evidence`
- `Dismiss candidate`

This keeps summary, rationale, and action in one place instead of forcing the user to bounce between tabs.

## Information Hierarchy

The Discovery tab should prioritize information in this order:

1. active surveillance target
2. best next action
3. ranked candidates
4. provenance and confidence rationale
5. watchlist management and scan controls

Watchlist and scan controls remain important, but they should no longer dominate the screen once monitoring is active.

## State Model

The tab should have four explicit UI states.

### State A: Empty watchlist

Purpose:

- guide the user to add the first monitored drug

Layout behavior:

- compact empty-state banner at top
- watchlist management surface visible
- candidate workspace replaced by a clear placeholder

Primary action:

- `Add first drug`

Message:

- `No products are under surveillance yet. Start a watchlist to enable continuous scanning across FAERS and literature sources.`

### State B: Watchlist active, no signals yet

Purpose:

- encourage first scan or confirm scan cadence

Layout behavior:

- full surveillance context strip appears
- scan controls remain visible inline near the top
- candidate workspace shows an empty surveillance state, not a separate step card

Primary action:

- `Scan now`

Message:

- `The watchlist is active. Run the first scan to detect weighted signal candidates.`

### State C: Signals available

Purpose:

- support triage and selection

Layout behavior:

- candidate list becomes the dominant center surface
- selected row populates the evidence rail
- top strip keeps context and scan freshness visible

Primary action:

- `Open review` on the selected candidate

### State D: Filtered or searched view

Purpose:

- help the user narrow a large surveillance set

Layout behavior:

- preserve layout, only change candidate set
- show visible filter summary above the list

Example filter summary:

- `Showing 6 of 24 candidates · High confidence · Unreviewed`

## Component Design

### Surveillance context strip

A low-height, high-density header block.

Use:

- restrained border
- light background tint only when needed for state emphasis
- tight metadata rows

Avoid:

- oversized hero presentation
- large decorative cards

### Candidate table or ranked list

The center body should look like a working queue, not a gallery.

Recommended desktop columns:

- Signal
- Confidence
- Why surfaced
- Sources
- Status
- Updated

Recommended mobile behavior:

- collapse into stacked list rows
- preserve confidence, provenance, and status in the first visible line group

### Evidence rail

The right rail should feel analytical.

Sections:

- `Summary`
- `Why this was surfaced`
- `Source coverage`
- `Evidence excerpts`
- `Gaps`
- `Actions`

This is where trust is built.

## Interaction Design

### Add drug flow

- initiated from the context strip or watchlist drawer
- should not navigate away from Discovery
- successful add updates the surveillance context immediately

### Scan flow

- `Scan now` starts from inline controls in the top strip or secondary controls panel
- scan progress appears as lightweight status, not as a blocking modal
- results stream into the candidate list when ready

### Candidate selection

- single click selects a row
- selection updates the evidence rail
- double click or explicit CTA opens Review & Validate with preserved context

### Reviewer handoff

- `Open review` should move the candidate to Review & Validate without losing its provenance summary
- Discovery should then reflect the new state as `sent to review`

## Visual Direction

The Discovery tab should look like a restrained research workbench.

Design characteristics:

- light, quiet surfaces
- thin borders and subtle separators
- high typographic clarity
- compact metadata chips
- limited accent color used for state, not decoration
- denser tables and rows than the current card stack

State color guidance:

- neutral for normal monitoring
- blue for live scan or freshness
- amber for evidence gaps
- red only for high-priority safety concern or urgent review state

## Proposed Screen Composition

```text
+---------------------------------------------------------------+
| Monitoring 8 active products for new signal candidates        |
| 8 active products · FAERS + PubMed · Weekly scan · Last 2h    |
| [Add drug] [Scan now] [Edit cadence]     FAERS live PubMed live|
+---------------------------------------------------------------+
| Search... | All | New | High confidence | Needs evidence | Sort|
+---------------------------------------------------+-----------+
| Product / Event   Confidence   Why surfaced       | Summary   |
| Semaglutide       0.91         FAERS + 3 papers   | Signal    |
| Panitumumab       0.84         serious cases up   | rationale |
| ...                                               | Evidence  |
|                                                   | Gaps      |
|                                                   | Actions   |
+---------------------------------------------------+-----------+
```

## What Changes From The Current Discovery Tab

Remove or reduce:

- large sequential step cards once the watchlist is active
- flow arrows as a dominant organizing device
- oversized explanation blocks above the working content

Elevate:

- surveillance question or monitored cohort title
- ranked candidate list
- source provenance and confidence rationale
- inline scan freshness and cadence
- direct reviewer handoff actions

Keep:

- watchlist-first empty-state guidance
- scan-first guidance when no detections exist
- review-first guidance when candidates are ready
- Safety shell left navigation and surrounding workflow framing

## Build Recommendation

Implement the new Discovery tab in this order:

1. keep the current top guidance states
2. convert the active-watchlist area into a persistent surveillance header plus table workspace
3. replace the current signal card grid with a dense candidate list or table
4. add the right-side evidence rail for selected candidate rationale
5. connect `Open review` as the primary handoff action

This preserves the current TDD work while moving the tab toward a true evidence-first PV workflow.