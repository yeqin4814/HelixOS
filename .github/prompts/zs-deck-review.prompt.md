---
description: "Review or polish a ZS-style deck against the sample template, executive slide standard, and QC utility"
name: "ZS Deck Review"
argument-hint: "Name the deck, builder, or slide set to review"
agent: "agent"
model: "GPT-5 (copilot)"
---
Review the requested ZS-style deck, builder, or slide workflow.

Use these references as the review baseline:
- [Sample Slides](../../docs/positioning/Sample%20Slides.pptx)
- [ZS executive slide standard](../../docs/positioning/ZS_EXECUTIVE_SLIDE_STANDARD.md)
- [ZS template implementation guide](../../docs/positioning/ZS_TEMPLATE_IMPLEMENTATION_GUIDE.md)
- [ZS deck QC utility](../../docs/positioning/zs-deck-qc.cjs)

Review rules:
- Findings first, ordered by severity.
- Focus on template drift, weak hierarchy, excess copy, missing source treatment, and inconsistent typography or spacing.
- Run the QC utility when a concrete `.pptx` is available.
- If asked to polish, make the fixes, then rebuild and re-run QC before finishing.

Apply the requested review or polish task from the slash-command input.

In the final response, include:
- findings first when review-only
- changed files if you made fixes
- the QC command and result when a `.pptx` was checked
