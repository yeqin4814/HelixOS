# Safety UX Research: Elicit-Inspired Workflow

## Scope

This note captures a targeted UX study of Elicit's public product experience so the Safety module can mirror its core interaction model without copying branding or content.

## Research Method

- Attempted live browser navigation with Pinchtab to `https://elicit.com`.
- Browser navigation was blocked by allowlist restrictions in this environment.
- Fallback research used live page extraction from:
  - `https://elicit.com`
  - `https://elicit.com/solutions/search`
  - `https://elicit.com/solutions/reports`
  - `https://elicit.com/solutions/alerts`
- Representative product screenshots referenced by those pages were downloaded locally, but direct vision analysis is disabled in this environment. Screen descriptions from the live pages were used instead.

## What Elicit Actually Feels Like

Elicit does not feel like a chat app with a thin research skin. It feels like a structured evidence workspace.

The dominant product patterns are:

- Question-first entry. The user starts from a research question, not a tool picker.
- Workflow-first progression. Search leads into screening, screening leads into synthesis, synthesis leads into ongoing alerts.
- Evidence-first surfaces. Claims, summaries, and recommendations are consistently anchored to underlying source material.
- Table and list dominance. The interface is built around result sets, extracted fields, ranked items, and review queues rather than decorative dashboards.
- Transparent AI. The system explains why something was included, excluded, recommended, or cited.
- Progressive narrowing. Broad discovery becomes explicit filtering, screening, extraction, and report generation.
- Low-noise control density. There is a lot of capability, but the next action is always clearer than the full feature set.

## Information Architecture Patterns

Across Search, Reports, and Alerts, Elicit repeatedly uses the same product grammar:

1. Ask a question.
2. Search and rank the corpus.
3. Screen and refine with transparent criteria.
4. Extract structured evidence.
5. Synthesize into a report or ongoing alert.

The important detail is that each step is legible. The product does not collapse the entire flow into one generic canvas.

## Screen Composition Patterns

From the live page descriptions, the product screens consistently emphasize these layouts:

- A central working surface with the main question, table, report, or alert list.
- Adjacent context panels for criteria, extracted quotes, or recommendation rationale.
- Dense but readable rows/cards with visible metadata such as relevance, journal, year, citations, or extracted fields.
- Inline provenance. Sentence-level citations and supporting quotes are core UI, not buried secondary details.
- Clear workflow labels such as screening, inclusion, eligibility, alerts enabled, or relevance scoring.

## Interaction Patterns Worth Mirroring

### 1. Research-question framing

Elicit consistently frames work around the question the user is trying to answer.

For Safety, that means the center of gravity should not be the module name or a feature grid. It should be a concrete surveillance question, for example:

- What new safety evidence exists for semaglutide?
- Which monitored products generated high-confidence signal candidates this week?

### 2. Screening transparency

Elicit repeatedly highlights why something was included or excluded.

For Safety, each signal candidate should show:

- why it was surfaced
- which sources contributed
- what confidence inputs were used
- what is still missing before validation

### 3. Evidence beside summary

Elicit places supporting quotes and evidence close to conclusions.

For Safety, the review surface should keep signal summary, FAERS counts, literature support, and extraction gaps on the same screen rather than forcing deep drilling before trust can be formed.

### 4. Workflow continuity

Elicit treats alerts as part of the same loop, not a detached feature.

For Safety, watchlist, scan, review, and report should feel like one pipeline with preserved context, not separate tabs with reset mental state.

### 5. Structured results over decorative metrics

Elicit's strongest screens are not hero dashboards. They are ranked, structured worklists.

For Safety, candidate tables and review queues should dominate over KPI cards once the user is inside the workflow.

## Current Safety UX vs. Elicit Pattern

The current Safety shell already moved in the right direction with:

- left-side workflow navigation
- a centered next-step card
- contextual right-rail behavior
- discovery guidance states in the discovery tab

But it still differs from Elicit in several important ways.

### Gap 1: Too much stage framing, not enough question framing

Current Safety emphasizes workflow stages such as Discovery, Review & Validate, and Reports.

Elicit emphasizes the specific question or evidence task currently underway.

Implication:

The Safety center panel should anchor around the active surveillance question or active work item before it anchors around the stage label.

### Gap 2: Cards still dominate where ranked worklists should dominate

Current Discovery uses several stacked section cards.

Elicit tends to transition quickly into dense, scannable work surfaces: result lists, tables, criteria, and extracted fields.

Implication:

The Discovery experience should compress into a single continuous workspace once the watchlist exists, with scan controls, detected candidates, and source evidence arranged as one working surface instead of three disconnected panels.

### Gap 3: Evidence is still downstream

Current Safety exposes evidence, but not yet with the same inline, sentence-level trust model.

Implication:

Each signal row should carry visible provenance chips and an expandable reason block such as:

- Detected from FAERS disproportionality
- Supported by 3 PubMed sources
- Confidence raised by case seriousness
- Missing full-text confirmation

### Gap 4: The next action is clear, but the selection rationale is not yet equally clear

Elicit is strong at telling the user not only what to do next but why the system surfaced the present item.

Implication:

Safety should pair every next-step prompt with a short machine rationale and a source-backed confidence summary.

### Gap 5: Reports should feel like living evidence syntheses, not exports

Elicit Reports are auditable and revisable.

Implication:

Safety Reports should foreground:

- generated narrative
- linked evidence blocks
- included/excluded source sets
- ability to regenerate after review changes

## Concrete Patterns To Mirror In Safety

### Discovery

Mirror this Elicit pattern:

- question or monitored topic at the top
- structured result area underneath
- transparent refinement and rationale nearby

Translate to Safety as:

- top bar with active watchlist question or product surveillance target
- compact scan controls inline, not as a large standalone feature card
- candidate table as the primary body
- right-side rationale or evidence drawer for the selected candidate

### Review & Validate

Mirror this Elicit pattern:

- recommendation plus supporting quote plus manual override on the same screen

Translate to Safety as:

- selected signal summary
- recommendation state and confidence
- evidence excerpts and source provenance
- explicit reviewer actions: confirm, monitor, reject, request more evidence

### Reports

Mirror this Elicit pattern:

- report body with inline citations and visible regeneration path

Translate to Safety as:

- report draft in the central pane
- evidence-linked paragraphs
- visible section-level source support
- rerun report when review decisions or imported evidence changes

## Recommended Safety Layout Shift

To mirror Elicit more closely, the Safety module should evolve from:

- stage cards in a guided shell

to:

- a persistent evidence workspace with workflow-aware subpanels

Recommended composition:

- Left rail: workflow and saved views
- Top center: active surveillance question, active product or cohort, source freshness, and scan status
- Main center: ranked candidate list or report body depending on mode
- Right rail: explanation, provenance, inclusion logic, and reviewer actions

That preserves the current side navigation work while making the center feel more like Elicit.

## Visual Direction To Mirror

Based on the public product pages and screenshot descriptions, the feel to mirror is:

- restrained light surfaces
- dense information with generous alignment and spacing
- subtle borders instead of heavy containers
- typography that prioritizes reading over decoration
- strong hierarchy through labels, metadata, and evidence annotations
- limited accent color used for state, not for ambiance

Do not mirror:

- branding
- exact copy
- exact iconography
- exact colors

Mirror instead:

- research-workbench feel
- evidence credibility cues
- workflow continuity
- structured list and report ergonomics

## Immediate Design Deltas For Helix Safety

1. Replace large stacked discovery cards with a single split workspace once the watchlist is non-empty.
2. Make the selected surveillance question or monitored drug set the primary page title in the center pane.
3. Convert signal candidates into a dense sortable table or ranked list with visible provenance and confidence inputs.
4. Add inline inclusion or exclusion rationale to each candidate row.
5. Make review actions live beside evidence, not in a separate mental context.
6. Reframe reports as editable evidence syntheses with inline support, not final-form exports.

## Implementation Hypothesis

The closest faithful interpretation of Elicit for Safety is not a prettier dashboard. It is a more legible evidence pipeline.

If we keep the current left navigation but redesign the center into a continuous evidence workspace, Safety will feel much closer to Elicit while still matching Helix's PV use case.