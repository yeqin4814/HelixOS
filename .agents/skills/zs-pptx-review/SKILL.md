---
name: zs-pptx-review
description: "Use when reviewing, quality-checking, polishing, or critiquing a PowerPoint deck that should follow ZS template standards, especially when the user says review this deck, QC this slide, polish this presentation, check this PowerPoint, or asks whether a deck matches Sample Slides.pptx or ZS executive standards."
---

# ZS PowerPoint Review Skill

## Purpose

This skill reviews PowerPoint work against the ZS presentation standard in this repository.

Primary references:

1. `docs/positioning/Sample Slides.pptx`
2. `docs/positioning/ZS_EXECUTIVE_SLIDE_STANDARD.md`
3. `docs/positioning/ZS_TEMPLATE_IMPLEMENTATION_GUIDE.md`
4. `docs/positioning/zs-deck-qc.cjs`

## When to Use

Use this skill when:

1. the user asks to review or QC a deck
2. the user asks whether a PowerPoint matches ZS standards
3. a deck in `docs/positioning` needs executive-readiness feedback
4. a slide needs polishing, tightening, or standardization

## Review Checklist

### Story and Structure

1. Title states the answer, not the topic.
2. Each slide carries one idea only.
3. The slide follows problem, insight, impact when appropriate.

### Content Density

1. Title fits within 2 lines.
2. Body stays within 60 words.
3. Executive slides prefer 30 to 40 words.
4. Supporting points are short and limited.

### Typography and Tone

1. Sentence case is used by default.
2. Title case is reserved for proper nouns and formal titles.
3. Tone is direct, modern, and executive-readable.

### Visual and Brand Discipline

1. Slide archetype aligns with the ZS template family.
2. Fonts, colors, and spacing are consistent.
3. Visuals are restrained and not over-designed.
4. The slide avoids generic stock-visual clutter.

### Data and Charts

1. Title includes the takeaway.
2. Units are visible.
3. Legend or direct labels are present.
4. Source footnote is included.
5. The chart supports the message rather than replacing it.

## Output Format

When reviewing a deck, report:

1. the highest-severity ZS compliance issues first
2. exact slide-level or pattern-level problems
3. concise rewrite or redesign guidance
4. whether the deck is executive-ready, needs polish, or needs redesign

When quick automation is useful, pair the review with `node docs/positioning/zs-deck-qc.cjs <deck.pptx>` to flag title-line overflow, excessive body copy, and missing source-footnote patterns before manual polish.

## Common Failure Modes

1. topic title instead of insight title
2. too many ideas on one slide
3. body copy reads like memo text instead of slide text
4. chart without explicit takeaway or source
5. inconsistent layout treatment across slides
6. visual density too high for executive scanning

## Success Standard

A deck passes when it is:

1. insight-led
2. visually consistent with the ZS template family
3. concise enough for executive scanning
4. presentation-ready without major cleanup