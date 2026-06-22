---
name: zs-pptx
description: "Use when creating, editing, reviewing, or updating PowerPoint decks that should follow the ZS template style, especially when the user mentions ZS, Sample Slides.pptx, client deck, executive deck, docs/positioning, or a PowerPoint that must match ZS standards. This skill is for future PowerPoint creation in this workspace and should be used alongside the generic pptx workflow whenever ZS-specific layout, content-density, chart, and branding rules matter."
---

# ZS PowerPoint Skill

## Purpose

This skill tailors PowerPoint work in this repository to the ZS template and design norms anchored by `docs/positioning/Sample Slides.pptx`.

Use this skill to avoid generic deck output and keep future presentations aligned with ZS executive standards.

Primary reference:
- `docs/positioning/Sample Slides.pptx`

Secondary reference:
- `docs/positioning/ZS_EXECUTIVE_SLIDE_STANDARD.md`
- `docs/positioning/ZS_TEMPLATE_IMPLEMENTATION_GUIDE.md`
- `docs/positioning/build-zs-template-deck.cjs`
- `docs/positioning/build-zs-client-exec-deck.cjs`
- `docs/positioning/zs-deck-qc.cjs`

## When to Use

Use this skill when any of the following are true:

1. the user mentions ZS, ZS template, or `Sample Slides.pptx`
2. the user wants a client-facing or executive-facing deck in this repo
3. the deck lives in `docs/positioning`
4. the deck should look like an existing ZS presentation rather than a custom creative design

## Non-Negotiable Standards

### Content Density

1. Title must be at most 2 lines.
2. Body copy must be at most 60 words per slide.
3. Prefer 30 to 40 words for executive slides.
4. Use 3 to 5 supporting points maximum.

### Storytelling

1. Title must state the answer, not the topic.
2. Every slide should carry one idea only.
3. Structure slides around problem, insight, impact when possible.

### Typography and Tone

1. Use sentence case by default.
2. Use title case only for names and proper titles.
3. Keep tone clean, modern, and conversational.

### Branding and Visual Discipline

1. Consistency is more important than novelty.
2. Prefer approved ZS assets when available.
3. Avoid random stock imagery and off-brand icon sets.
4. Prefer teal and white accents for icon treatments.

### Chart Rules

Every chart must include:

1. a title
2. units or measures
3. legend or direct labels
4. a visible key insight on the slide
5. a source footnote

## Workflow

### 1. Start from the Reference Template

Before creating or editing slides:

1. inspect `docs/positioning/Sample Slides.pptx`
2. identify the closest matching slide archetype
3. reuse stable patterns instead of inventing new visual systems

### 2. Choose the Production Path

Use the right path for the job:

1. For an existing `.pptx`, use template-aware PPTX editing.
2. For code-generated decks in this repo, prefer the established `docs/positioning/build-*.cjs` PptxGenJS pattern.
3. For new decks in `docs/positioning`, keep output structurally compatible with the sample template and nearby client decks.

### 3. Apply the ZS Slide Standard

Follow `docs/positioning/ZS_EXECUTIVE_SLIDE_STANDARD.md` for:

1. slide anatomy
2. title style
3. visual hierarchy
4. chart treatment
5. QC checklist

Follow `docs/positioning/ZS_TEMPLATE_IMPLEMENTATION_GUIDE.md` for:

1. extracted template fonts and palette tokens
2. reusable layout archetypes
3. implementation defaults for generated decks

Use `docs/positioning/build-zs-template-deck.cjs` as the starter scaffold when a new ZS-style deck should be generated in code.

Use `docs/positioning/build-zs-client-exec-deck.cjs` when the deck is aimed at senior external stakeholders and should bias toward fewer words, stronger implication framing, and cleaner decision-oriented slide structures.

### 4. Run QA Before Completion

Do not stop at generation.

Check for:

1. title overflow beyond 2 lines
2. excessive body copy
3. weak message hierarchy
4. missing chart units or source notes
5. layout drift from the reference template
6. clutter that weakens executive readability

If the task is review-only or QC-heavy, also use the workspace review skill in `.agents/skills/zs-pptx-review/`.

For a fast automated compliance pass, run `node docs/positioning/zs-deck-qc.cjs <deck.pptx>` before final handoff.

## Repo-Specific Guidance

This repository already contains multiple deck builders under `docs/positioning`.

When working here:

1. prefer adapting existing builders over starting from scratch when the deck type is similar
2. keep file names and output locations aligned with the `docs/positioning` pattern
3. if a deck is being generated for executives, trim copy first and embellish later

## Anti-Patterns

Avoid the following:

1. agenda-style clutter
2. topic titles instead of answer titles
3. paragraph-heavy slides
4. custom decorative motifs that do not match the template
5. unlabeled charts or charts without a source footnote
6. slides that try to carry multiple insights at once

## Output Standard

A strong ZS-style slide in this repo should be:

1. insight-led
2. visually restrained
3. easy to scan in under a minute
4. suitable for executive or client review without major cleanup