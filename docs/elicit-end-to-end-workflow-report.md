# Elicit End-to-End Workflow Report

Date: 2026-05-10

## Run context

- Runner: Magnitude via signed-in Chrome CDP session
- Config: `tests/magnitude/magnitude.config.ts`
- Research case: `tests/magnitude/elicit-workflow-report.mag.ts`
- Model path: `openai-generic` using `qwen3.6-35b-blackwell` at `https://ollama.clinivisa.com/v1`
- Target: `https://elicit.com`

## Executive summary

Elicit currently presents a three-stage research workflow:

1. A signed-in home launcher organized as `Workflows`, `Tools`, and `Recents`.
2. A research-agent workspace reached from a recent item or a new prompt submission.
3. A report-style review notebook with step controls for sources, screening, extraction, and sharing.

The home launcher and review notebook were captured clearly in the latest Magnitude run. The research-agent URL resolved to the expected agent page and title, but the captured visible state remained a loading workspace shell during this run, so the agent-stage observations below distinguish between confirmed navigation and confirmed rendered UI.

## Observed workflow

### 1. Signed-in home launcher

Observed URL: `https://elicit.com/`

Confirmed structure:

- Left navigation contains `Recents` and `Library`.
- Primary workspace sections are `Workflows`, `Tools`, and `Recents`.
- Workflow choices shown on the page are `Research agent`, `Report`, and `Systematic review`.
- Tool choices shown on the page are `Find papers`, `Chat with papers`, and `Extract data`.
- The central composer uses a compact control row with:
  - output type selector set to `Research agent`
  - template selector set to `General`
  - extended-thinking toggle
  - attach control
  - submit control
- The page exposes recent and suggested work items immediately below the composer.

Behavioral takeaway:

The home page is not a marketing surface after login. It is a tight action launcher that lets the user either resume recent work or start a new workflow from a minimal composer.

### 2. Research-agent workspace

Observed URL: `https://elicit.com/agent/aaf9189b-fc99-44f7-a521-8049302646b7`

Confirmed navigation:

- The recent-agent link resolves to a valid signed-in agent workspace URL.
- The browser title updates to `Elicit: Comparative Efficacy of Baxtrostat and Spironolactone in Resistant Hypertension`.

Confirmed rendered surface during this run:

- Visible body text remained `Loading... Loading workspace`.
- No rendered headings, action buttons, or evidence panels were available to the capture at the moment the page was sampled.

Behavioral takeaway:

The end-to-end workflow does route through the research-agent workspace, but this specific Magnitude capture did not observe the hydrated agent UI. For documentation purposes, the transition itself is confirmed, while the fully rendered agent-stage layout remains unverified in this run.

### 3. Review notebook workspace

Observed URL: `https://elicit.com/review/5ad5387c-70c0-4178-8c82-76277a3faf7e`

Confirmed structure:

- The notebook title is `Baxtrostat in Resistant Hypertension`.
- The workspace header exposes `Research report`, `View only`, `Create alert`, and `Share`.
- The top control strip includes:
  - `Paper sources`
  - `Abstract screening`
  - `Recommended abstracts`
  - `Extraction definition`
  - `Extraction results`
- The notebook body is sectioned and highly structured rather than chat-like.
- Visible sections include:
  - `Abstract`
  - `Methods`
  - `Results`
  - `Characteristics of Included Studies`
  - `Patient Characteristics`
  - `Intervention Details`
  - `Blood Pressure Outcomes`
  - `Primary Efficacy Endpoints`
  - `Meta-Analytic Evidence`
  - `Safety Profile`
  - `Overall Adverse Events`
  - `Hyperkalemia`
  - `Subgroup Analyses and Response Predictors`
  - `Comparison to Other Treatments`
  - `Synthesis`
  - `References`
- Source links are visible as structured citation entries linked to notebook source pages.

Behavioral takeaway:

The review stage behaves like a notebook or report workspace, not like a lightweight result card. It combines an action header, step-level controls, a long-form evidence synthesis, and direct source traceability.

## End-to-end flow map

1. The signed-in user lands on a compact launcher home.
2. The user either chooses a workflow or enters a prompt in the central composer.
3. Recent work shortcuts can reopen existing agent and review work directly.
4. Agent work is URL-addressable and acts as the synthesis stage between prompt initiation and formal review output.
5. Review work is URL-addressable and renders as a structured report notebook with explicit evidence-processing steps.

## UX implications for Helix Safety

- The Discovery surface should stay compact and action-first, centered on workflow selection, prompt entry, and recent work recovery.
- The Review surface should preserve a notebook-like control strip for source selection, screening, extraction, and sharing.
- Report-style outputs should emphasize structured sections and citation traceability over narrative chrome.
- Home, agent, and review are separate interaction modes. The layout and controls should visibly shift between those stages rather than feeling like one continuous dashboard.

## Run notes

- The older assertion-based case at `tests/magnitude/elicit-safety-research.mag.ts` now fails on the agent-stage check before later captures complete.
- The report-only case at `tests/magnitude/elicit-workflow-report.mag.ts` was added to preserve deterministic evidence capture even when one stage is still hydrating.