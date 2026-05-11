# Safety Refactor Brief From Elicit UX Research

This brief translates the browser-observed Elicit run into concrete guidance for Helix Safety Discovery, Review, and Reports.

## What Elicit Exposes

### Signed-in home workspace

Observed on the signed-in home page:

- Top-level framing is organized around `Workflows`, `Tools`, and `Recents`.
- The home state behaves like a launchpad, not a dense dashboard.
- Recent work items are first-class navigation targets and double as resumable entry points.
- The primary composition area is lightweight and sits near workflow selection rather than behind heavy chrome.

### Research-agent workspace

Observed on a recent agent page:

- The main surface is synthesis-first: a generated answer is visible immediately.
- Evidence is adjacent to synthesis instead of hidden in a separate route.
- Source review is attached to the answer through cited-source affordances such as `View cited sources`.
- Share and lightweight export actions are present in the working view, including `Share` and markdown download.
- Suggested follow-up prompts keep the user in the same context instead of forcing a route change.
- The page keeps persistent controls sparse and uses contextual controls for detail expansion, citations, copying, and follow-up actions.

### Review or report workspace

Observed on a recent review page:

- The page is sectioned into a long-form report with strong topical headings.
- Supporting evidence workflow steps remain visible in the same workspace: `Paper sources`, `Abstract screening`, `Recommended abstracts`, `Extraction definition`, and `Extraction results`.
- Reporting and evidence operations are part of one continuous surface rather than split across disconnected tabs.
- Sharing is available at the notebook level and the report level.
- The report sidebar and section navigation give the page a durable structure while tables and controls stay contextual inside sections.

## Implications For Helix Safety

### Discovery

- Treat Discovery as a launchpad with explicit workflow choices and resumable recent work, not as a mixed dashboard of unrelated modules.
- Keep intake close to the workflow chooser so starting a new line of inquiry feels immediate.
- Promote recent investigations as entry points that reopen ongoing work rather than static history cards.
- Reduce always-on chrome in favor of a clearer center column with a small number of strong actions.

### Review

- Make synthesis and evidence coexist in one working view instead of requiring route switches between answer, sources, and notes.
- Keep citations, evidence drawers, and inspection panels contextual to the current synthesis block.
- Use follow-up prompts or next-step chips to extend the same investigation instead of sending users back to a separate queue.
- Prefer compact persistent controls with contextual reveal for copy, compare, cite, and expand actions.

### Reports

- Structure Reports as a sectioned narrative document with visible evidence workflow stages around it.
- Keep source selection, screening, extraction, and reporting within one report workspace rather than treating them as separate products.
- Use a stable report sidebar or section rail for orientation, while keeping data tables and filters local to the section they affect.
- Preserve lightweight share and export actions inside the report surface.

## Design Principles To Carry Forward

- Launchpad first: home should start or resume work quickly.
- Synthesis first: lead with the answer, not the controls.
- Evidence adjacent: sources and extraction should sit next to synthesis, not behind separate navigation.
- Contextual tools: show advanced controls when the current artifact makes them relevant.
- Continuous workspace: avoid route fragmentation between intake, review, and report assembly.

## Concrete Refactor Moves

1. Rework Safety Discovery into a workflow launcher plus recent investigations strip.
2. Pull evidence inspection into the same review canvas as synthesis and recommendations.
3. Give Reports a narrative document spine with visible upstream evidence steps.
4. Collapse persistent chrome where it does not help orientation.
5. Add lightweight share and export affordances near the active artifact rather than in global overflow menus.

## Evidence Basis

These conclusions come from the current Elicit workflow report in [docs/elicit-end-to-end-workflow-report.md](/Users/qin.ye/Documents/Projects/Helix/HelixOS/docs/elicit-end-to-end-workflow-report.md) and the report-only Magnitude capture in [tests/magnitude/elicit-workflow-report.mag.ts](/Users/qin.ye/Documents/Projects/Helix/HelixOS/tests/magnitude/elicit-workflow-report.mag.ts), which recorded browser-grounded signed-in surfaces for:

- Elicit home workspace
- A recent research-agent route and title state
- A recent review or report page