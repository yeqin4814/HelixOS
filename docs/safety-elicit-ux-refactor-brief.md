# Safety Refactor Brief From Elicit UX Research

This brief translates the browser-observed Elicit run into concrete guidance for Helix Safety Discovery, Review, and Reports.

## What Elicit Exposes

### Live signed-in browser addendum (2026-05-12)

Additional browser-grounded research was run on 2026-05-12 against a live signed-in Elicit session through Chrome CDP using deterministic Playwright and Magnitude capture.

Observed on the current signed-in home page:

- The home launcher is even lighter than the earlier report suggested.
- The visible top-level navigation remains centered on `Recents` and `Library`, while the working surface stays focused on a single composer rather than a dashboard grid.
- The primary composer is a single `Research query` textarea with placeholder copy `What are you researching?`.
- The compact control row still uses `Research agent`, `General`, extended-thinking, attach, and submit controls.
- The page now surfaces `Suggested prompts` directly under the composer instead of pushing users first into dense operational modules.

Observed after submitting `spironolactone adverse events` from the signed-in home page:

- The product routes directly into a hydrated agent workspace at a URL-addressable `/agent/...` route rather than leaving the user on the home launcher.
- The page title updates to `Elicit: Spironolactone Adverse Events Analysis`.
- The center surface is synthesis-first: a complete answer appears immediately, followed by source traceability and contextual controls.
- The workspace header stays sparse: `Artifacts`, `Share`, feedback, and conversation/artifact toggles are present, but they do not dominate the page.
- The answer flow exposes explicit process markers such as `Ran analysis`, visible search steps, and `Sources considered` blocks instead of hiding machine work in a separate audit screen.
- Citation review is inline and close to the answer: cited papers are visible as named affordances like `Václavík et al. 2019`, `Lachaine et al. 2011`, and `View 4 cited sources`.
- Follow-up suggestions stay inside the same workspace as executable next steps, for example `Deep-dive into spironolactone safety by indication`, `Compare with eplerenone safety`, and `Focus on acne-specific side effects`.
- Free-form continuation remains available through a bottom `Message input` instead of requiring the user to go back to the launcher.

Observed after clicking a follow-up suggestion (`Compare with eplerenone safety`):

- Elicit keeps the user inside the same agent-style workspace instead of sending them to a separate tool page.
- The thread appends a new analysis block with its own `Ran analysis` and `Sources considered` sections, preserving the prior answer above it.
- The follow-up pass reuses prior context explicitly (`Read context`, referenced variables, prior source reuse) rather than pretending each query is isolated.
- The result is a stacked investigation transcript with evidence-backed sub-analyses, not a new dashboard state.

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
- Live 2026-05-12 capture confirms that the current agent route can hydrate into a fully rendered working surface for a newly submitted query, not only a loading shell.
- The answer body now visibly includes machine process breadcrumbs such as `Ran analysis`, concrete search counts, and `Sources considered` sections, which means provenance is part of the main reading flow.
- The bottom continuation input stays available in the agent workspace, making follow-up narrowing part of the same conversation-and-evidence surface.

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
- Keep suggested prompts lightweight and directly beneath the composer rather than replacing the page with operational modules too early.
- After submit, transition immediately into a synthesis-first working surface with inline process breadcrumbs, cited sources, and follow-up chips.
- Preserve a bottom continuation input or equivalent inline follow-up surface so narrowing the investigation does not require returning to the launchpad.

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
2. After Discovery submit, open a synthesis-first case surface that exposes `Ran analysis`-style progress, cited sources, and follow-up chips in one column.
3. Pull evidence inspection into the same review canvas as synthesis and recommendations.
4. Give Reports a narrative document spine with visible upstream evidence steps.
5. Keep continuation input and follow-up prompts inside the active case instead of bouncing users back to a global launcher.
6. Collapse persistent chrome where it does not help orientation.
7. Add lightweight share and export affordances near the active artifact rather than in global overflow menus.

## Evidence Basis

These conclusions come from the current Elicit workflow report in [docs/elicit-end-to-end-workflow-report.md](/Users/qin.ye/Documents/Projects/Helix/HelixOS/docs/elicit-end-to-end-workflow-report.md) and the report-only Magnitude capture in [tests/magnitude/elicit-workflow-report.mag.ts](/Users/qin.ye/Documents/Projects/Helix/HelixOS/tests/magnitude/elicit-workflow-report.mag.ts), which recorded browser-grounded signed-in surfaces for:

- Elicit home workspace
- A recent research-agent route and title state
- A recent review or report page

This brief also incorporates the 2026-05-12 live signed-in browser pass captured through:

- [tests/magnitude/elicit-intent-composer-research.mag.ts](/Users/qin.ye/Documents/Projects/Helix/HelixOS/tests/magnitude/elicit-intent-composer-research.mag.ts)
- deterministic Playwright CDP capture against the live signed-in Elicit session for:
	- home/composer
	- post-submit agent workspace for `spironolactone adverse events`
	- follow-up narrowing after `Compare with eplerenone safety`