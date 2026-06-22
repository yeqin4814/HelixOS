# ZS Template Implementation Guide

Reference template: [Sample Slides.pptx](./Sample%20Slides.pptx)

## Purpose

This guide converts the ZS sample deck into implementation-ready layout, typography, and palette tokens for future PowerPoint generation in this repository.

This is stricter than the general standard in [ZS_EXECUTIVE_SLIDE_STANDARD.md](./ZS_EXECUTIVE_SLIDE_STANDARD.md). Use this when building decks or slide generators that should stay close to the sample template.

## 1. Template Facts Extracted from the File

### 1.1 Canvas

The sample deck uses PowerPoint wide format:

1. Width: 13.33 in
2. Height: 7.5 in
3. Internal PPT size: `12192000 x 6858000` EMU

### 1.2 Theme Fonts

The theme font scheme defines:

1. Major Latin font: Arial
2. Minor Latin font: Arial

However, the slide layout placeholders explicitly indicate a stronger practical rule:

1. Titles use Times New Roman
2. Body copy uses Arial

Use this repo-level implementation rule:

1. Title font: Times New Roman
2. Body font: Arial

### 1.3 Theme Colors

Extracted from `ppt/theme/theme1.xml`:

1. `dk1`: `#000000`
2. `lt1`: `#FFFFFF`
3. `dk2`: `#75737D`
4. `lt2`: `#EC7200`
5. `accent1`: `#1A1628`
6. `accent2`: `#EC7200`
7. `accent3`: `#32A29B`
8. `accent4`: `#EAC959`
9. `accent5`: `#408CFF`
10. `accent6`: `#7FD07D`
11. hyperlink: `#1A1628`
12. followed hyperlink: `#EC7200`

Recommended repo aliases:

1. Ink: `#1A1628`
2. Orange accent: `#EC7200`
3. Teal accent: `#32A29B`
4. Yellow accent: `#EAC959`
5. Blue accent: `#408CFF`
6. Green accent: `#7FD07D`
7. Grey text: `#75737D`
8. White background: `#FFFFFF`

## 2. Layout Catalog

The sample template contains 20 slide layouts. These are the reusable archetypes future decks should favor.

### Core Layouts

1. `Title`
2. `Title and Content`
3. `Title Only`
4. `Section Divider Dark`
5. `Section Divider Light`
6. `2 Column`
7. `3 Column`
8. `4 Column`
9. `5 Column`

### Asymmetric Content Layouts

10. `One Third LHS Dark`
11. `One Third LHS Light`
12. `One Third RHS Dark`
13. `One Third RHS Light`

### Image-Driven Layouts

14. `Half Image Dark`
15. `Half Image Light`
16. `Full Image`

### Specialty Layouts

17. `Focus/Callout`
18. `Blank`
19. `Presenter`
20. `End`

## 3. Placeholder Typography Rules from Layouts

The layouts themselves document the practical typography sizes.

### Title Sizes

1. Cover / section divider titles: Times New Roman 36 pt
2. Standard content slide titles: Times New Roman 32 pt

### Body Sizes

1. Main body text: Arial 18 pt
2. Larger content headers in multi-column layouts: Arial 20 pt
3. Smaller multi-column content in denser layouts: Arial 16 pt to 18 pt

### Repo Implementation Rule

Use these defaults when generating slides programmatically:

1. Cover title: 28 pt to 36 pt Times New Roman
2. Section divider title: 30 pt to 36 pt Times New Roman
3. Standard slide title: 24 pt to 32 pt Times New Roman
4. Main body: 16 pt to 18 pt Arial
5. Secondary detail: 10 pt to 12 pt Arial
6. Footnote: 8 pt to 9 pt Arial

## 4. Observed Slide Archetypes in the Sample Deck

The 16 sample slides show the following real usage patterns.

### 4.1 Cover Slide

Observed content:

1. presentation title
2. prepared-for line
3. date
4. confidentiality text

Use for:

1. client cover
2. internal briefing cover

### 4.2 Insight Grid Slide

Observed pattern on slide 2:

1. answer title
2. multiple opportunity pillars
3. short supporting phrases under each pillar

Use for:

1. 3-column or 4-column strategic summary

### 4.3 Process or Journey Slide

Observed pattern on slide 3:

1. sequenced stages
2. short labels
3. supporting explanatory phrases

Use for:

1. process flow
2. operating model
3. roadmap or lifecycle summary

### 4.4 Quantified Research Summary Slide

Observed pattern on slides 4, 7, and 8:

1. message title
2. percentages or support metrics
3. segment-level breakdowns
4. source note when applicable

Use for:

1. survey results
2. market evidence
3. executive quantitative readouts

### 4.5 Ecosystem / Stakeholder Slide

Observed pattern on slide 6:

1. center concept
2. ring or distributed ecosystem labels
3. two key proof statistics

Use for:

1. stakeholder maps
2. ecosystem collaboration slides
3. partner-network framing

### 4.6 Big Number / Callout Slide

Observed pattern on slides 8 and 9:

1. large percentage or single metric
2. short framing statement
3. clean whitespace around the main number

Use for:

1. one-number impact slides
2. executive callouts

### 4.7 Presenter Bio Slide

Observed pattern on slides 12 and 14:

1. presenter heading
2. names and roles
3. profile summary
4. expertise and background

Use for:

1. team intro
2. speaker profile

### 4.8 End Slide

Observed pattern on slide 16:

1. simple thank-you treatment

Use for:

1. closing slide
2. discussion prompt

## 5. Implementation Rules for New Decks

### 5.1 Layout Selection

Prefer choosing from the existing template archetypes before building custom structures.

Default mapping:

1. Cover -> `Title`
2. Section transition -> `Section Divider Dark` or `Section Divider Light`
3. Standard insight slide -> `Title and Content`
4. Side-by-side narrative -> `2 Column`
5. Pillar summary -> `3 Column` or `4 Column`
6. Executive callout -> `Focus/Callout`
7. Bio or team slide -> `Presenter`
8. Closing slide -> `End`

### 5.2 Copy Constraints

Even if the layout could hold more, enforce:

1. title max 2 lines
2. body max 60 words
3. executive target 30 to 40 words

### 5.3 Footnotes

Any external data or chart must include a source line in the footer zone.

### 5.4 DRAFT Artifacts

Some image layouts contain placeholder `DRAFT` text in the layout itself.

Before final output:

1. inspect image-based layouts carefully
2. remove leftover placeholder content
3. verify no draft label survives into deliverables

## 6. Workspace Slash Commands

Use the shared workspace prompts in `.github/prompts/` for recurring ZS deck tasks in VS Code chat.

### 6.1 Build or Update Deck Work

Use `/zs-deck-build` when you want to:

1. create a new ZS-style scaffold
2. update an existing builder in `docs/positioning`
3. regenerate a client-facing or executive-facing deck

This prompt steers work toward the sample template, shared builders, and the QC pass.

### 6.2 Review or Polish a Deck

Use `/zs-deck-review` when you want to:

1. review a deck or builder against ZS standards
2. identify template drift or excessive content density
3. polish an existing deck and verify the result

This prompt is intended for findings-first review and can also drive fix-and-reverify work.

### 6.3 Run Quick Compliance QA

Use `/zs-deck-qc` when you want to:

1. run the automated ZS compliance check on a `.pptx`
2. summarize slide-level pass or fail status
3. separate real issues from expected non-data slide exemptions

This is the fastest path for a reusable QA pass before sharing draft output.

## 7. Repo Builder Guidance

For generated decks in `docs/positioning`:

1. use `pres.layout = "LAYOUT_WIDE"`
2. use Times New Roman for slide titles
3. use Arial for body copy
4. use the extracted palette before inventing a custom one
5. use helper functions that enforce title and word-count limits

Starter scaffold:

1. [build-zs-template-deck.cjs](./build-zs-template-deck.cjs)

## 8. QA Requirements

Before any ZS-aligned deck is considered ready:

1. title lengths pass
2. body copy limits pass
3. source footnotes are present where required
4. slide type matches the closest template archetype
5. no leftover placeholders or draft markers remain
6. rendered slides are visually checked for overflow and clutter