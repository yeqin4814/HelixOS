# ZS Executive Slide Standard

Reference template: [Sample Slides.pptx](./Sample%20Slides.pptx)

Related implementation assets:

1. [ZS_TEMPLATE_IMPLEMENTATION_GUIDE.md](./ZS_TEMPLATE_IMPLEMENTATION_GUIDE.md)
2. [build-zs-template-deck.cjs](./build-zs-template-deck.cjs)
3. [build-zs-client-exec-deck.cjs](./build-zs-client-exec-deck.cjs)
4. [zs-deck-qc.cjs](./zs-deck-qc.cjs)

## Purpose

Use this standard for future PowerPoint creation and editing when the deck is expected to follow ZS client-facing design norms.

This standard is optimized for:

1. executive and client-facing storytelling
2. regulated-industry content
3. presentation-ready slides built from the ZS template style in `docs/positioning/Sample Slides.pptx`

## 1. Core Rules

### 1.1 Story Structure

1. One idea per slide.
2. Title must state the answer, not the topic.
3. Use headline-driven storytelling: problem, insight, impact.
4. If a title needs the word `and`, the slide likely contains two ideas and should be split.

### 1.2 Content Density

1. Title: maximum 2 lines.
2. Body copy: maximum 60 words per slide.
3. Executive target: prefer 30 to 40 words total.
4. Supporting points: 3 to 5 short points maximum.
5. Avoid dense paragraphs.

### 1.3 Typography and Tone

1. Use sentence case for titles, subtitles, body text, and CTAs.
2. Use title case only for names, official company titles, and expertise areas.
3. Tone should feel clean, modern, and conversational.
4. Avoid academic, overloaded, or overly formal copy.

### 1.4 Visual and Brand Discipline

1. Consistency is more important than creativity.
2. Reuse stable slide archetypes across the deck.
3. Do not introduce random stock imagery or custom icon styles.
4. Use approved ZS brand assets when available.
5. Prefer teal and white icon treatment when icon accents are needed.

### 1.5 Charts and Data Visuals

Every chart must include:

1. a title
2. units or measures
3. a legend or direct labels
4. an explicit slide-level insight statement
5. a source citation in the footnote area

Charts support the message. They do not replace the message.

## 2. Standard Slide Anatomy

### 2.1 Default Structure

1. Insight headline at the top
2. Optional one-line context setter
3. Main visual or structured layout occupying most of the slide
4. Short supporting points or callouts
5. Footnote source line when data is used

### 2.2 Visual Hierarchy

1. Large title first
2. Supporting evidence second
3. Footnotes last
4. White space is intentional and should be preserved

## 3. Preferred Slide Archetypes

### 3.1 Key Insight Slide

Use when one takeaway is supported by one or two visuals.

### 3.2 Section Divider Slide

Use minimal transition slides with very low content density.

### 3.3 Callout or Impact Slide

Use one bold number, message, or implication.

### 3.4 Agenda or Process Slide

Use consistent formatting, simple sequencing, and minimal copy.

### 3.5 Data Slide

Use an insight-led title, one primary chart, a direct takeaway, and source footnotes.

## 4. Writing Pattern

### 4.1 Good Title Pattern

Use:

1. `AI-enabled targeting improves conversion by 25%`
2. `Three governance gaps delay trusted AI adoption`
3. `Shared context reduces duplicate data spend`

Avoid:

1. `AI-enabled targeting results`
2. `Data governance overview`
3. `Market landscape and implications`

### 4.2 Pyramid Logic

1. Title = conclusion
2. Body = supporting evidence
3. Visual = proof

## 5. Workspace-Specific Guidance

This repo already generates multiple decks in `docs/positioning` using PptxGenJS builders.

When creating or editing future decks in this workspace:

1. Treat [Sample Slides.pptx](./Sample%20Slides.pptx) as the visual reference point.
2. Prefer extending or adapting the code-driven deck builders in `docs/positioning/build-*.cjs` when the deck is generated programmatically.
3. Keep layout and content choices aligned with ZS norms even when custom styling is possible.
4. For client and executive decks, reduce copy before adding more visual structure.
5. Use [ZS_TEMPLATE_IMPLEMENTATION_GUIDE.md](./ZS_TEMPLATE_IMPLEMENTATION_GUIDE.md) when exact template tokens or layout archetypes matter.
6. Use [build-zs-client-exec-deck.cjs](./build-zs-client-exec-deck.cjs) when the audience is senior client leadership and the deck should bias toward lower density and stronger implication framing.

## 6. ZS Quality Check

Use this checklist before sharing any draft:

1. Title clearly states the insight.
2. Title is no more than 2 lines.
3. Body text is no more than 60 words, preferably 30 to 40.
4. The slide contains one core idea only.
5. The visual carries most of the story.
6. Colors, fonts, and layout treatment are consistent with the deck.
7. Charts include labels, units, and footnotes.
8. No slide tries to do too much.

## 7. Practical Build Checklist

Before finalizing a deck in this repo:

1. Review the target slide structure against [Sample Slides.pptx](./Sample%20Slides.pptx).
2. Validate that each slide uses an insight-led headline.
3. Remove any dense paragraph blocks.
4. Confirm chart labels and source citations are present.
5. Run visual QA on rendered slides and check for overflow, clutter, alignment drift, and weak contrast.
6. Run `node docs/positioning/zs-deck-qc.cjs <deck.pptx>` for a quick title/body/footnote compliance pass.

## 8. Executive Upgrade Layer

For the strongest ZS-style executive slides, bias toward:

1. bigger headlines
2. fewer bullets
3. more whitespace
4. clearer problem to insight to impact flow
5. explicit implication framing for senior audiences