---
description: "Create or update a ZS-style deck workflow in this repo using the sample template, shared builders, and QC pass"
name: "ZS Deck Build"
argument-hint: "Describe the deck or slide work to build or update"
agent: "agent"
model: "GPT-5 (copilot)"
---
Create or update a ZS-style deck task for this repository.

Use these references as the source of truth:
- [Sample Slides](../../docs/positioning/Sample%20Slides.pptx)
- [ZS executive slide standard](../../docs/positioning/ZS_EXECUTIVE_SLIDE_STANDARD.md)
- [ZS template implementation guide](../../docs/positioning/ZS_TEMPLATE_IMPLEMENTATION_GUIDE.md)
- [Base scaffold builder](../../docs/positioning/build-zs-template-deck.cjs)
- [Client executive builder](../../docs/positioning/build-zs-client-exec-deck.cjs)
- [ZS deck QC utility](../../docs/positioning/zs-deck-qc.cjs)

Workflow requirements:
- Prefer adapting an existing builder before inventing a new layout system.
- Keep titles insight-led and body copy within the ZS density rules.
- If the task targets senior external stakeholders, bias toward the client executive deck pattern.
- If you touch a builder or generated deck, rebuild the target deck and run the QC utility.
- Match the sample template closely on typography, footer treatment, title structure, and visual restraint.

Apply the requested deck task from the slash-command input.

In the final response, include:
- changed files
- the build command you ran
- the QC command and result
