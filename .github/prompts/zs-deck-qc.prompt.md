---
description: "Run a fast ZS compliance pass on a deck and summarize slide-level issues, exceptions, and follow-up actions"
name: "ZS Deck QC"
argument-hint: "Path to the .pptx deck to quality-check"
agent: "agent"
model: "GPT-5 (copilot)"
---
Run a fast quality-control pass for the requested ZS deck.

Use:
- [ZS executive slide standard](../../docs/positioning/ZS_EXECUTIVE_SLIDE_STANDARD.md)
- [ZS template implementation guide](../../docs/positioning/ZS_TEMPLATE_IMPLEMENTATION_GUIDE.md)
- [ZS deck QC utility](../../docs/positioning/zs-deck-qc.cjs)

Checklist:
- Run `node docs/positioning/zs-deck-qc.cjs <deck.pptx>`.
- Summarize the result slide by slide.
- Call out any manual follow-up needed for storytelling, layout, or template fidelity that automation cannot fully judge.
- Distinguish true failures from expected non-data slide exemptions.

Run the QC pass for the deck named in the slash-command input.

In the final response, include:
- the QC command you ran
- the pass/fail summary
- any manual follow-up worth doing next
