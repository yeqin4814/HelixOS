# Helix OS: Team Collaboration & Skills Protocol

This document defines how human users interact with the AI Agent Team and specifies the core specialized skills each agent leverages to maintain the "Helix OS" standard.

## 1. Interaction Patterns (Human ↔ Team)

To engage the team effectively, the human user should leverage **High-Intent Invocations** and **Asynchronous Review Loops**.

### A. The "Strategic Brief" (Triggering the Team)
Instead of granular instructions, provide a high-level objective to **Ollie**.
- **Example**: *"Ollie, orchestrate the design and implementation of the clinical trial risk heatmap."*
- **Outcome**: Ollie will decompose the task and assign sub-tasks to Uno and Todd.

### B. The "Review Gate" (Verification)
Before any code is merged, use a **Verification Call**.
- **Example**: *"Todd, verify the SOLID compliance and run a Playwright check on the new grid."*
- **Outcome**: Todd will run the `webapp-testing` and `verification-before-completion` tools and report back.

### C. The "Handoff Interface"
- **Implementation Plan**: All design/dev work starts with a plan review (`implementation_plan.md`).
- **Walkthrough**: All completed work is presented via a `walkthrough.md` with visual evidence (screenshots/recordings).

---

## 2. Agent Skill Mapping

Based on project best practices, each agent is "loaded" with a specific suite of skills to ensure technical and domain excellence.

| Agent | Core Skill Suite | Purpose |
| :--- | :--- | :--- |
| **Ollie** | `brainstorming`, `writing-plans`, `subagent-driven-development` | Logic decomposition and strategic workflow planning. |
| **Uno** | `frontend-design`, `web-artifacts-builder`, `generate-image` | Creating "WOW" factor interfaces with high data density. |
| **Todd** | `test-driven-development`, `solid`, `webapp-testing` | Ensuring logic reliability and zero-regression code. |
| **David** | `using-git-worktrees`, `finishing-a-development-branch` | Maintaining branch hygiene and production stability. |
| **Rob** | `deep-research`, `research-lookup`, `literature-review` | Grounding the project in Life Sciences and competitor intel. |
| **Mark** | `internal-comms`, `doc-coauthoring`, `scientific-writing` | Translating "Signals" into compelling vision narratives. |

---

## 3. The "Double Programming" Workflow
For critical R&D or Regulatory logic (e.g., within the Evidence Center), the team follows a dual-path execution model:
1. **Rob** defines the scientific requirement (e.g., IPTW for a causal study).
2. **Todd** implements parallel verification scripts (e.g., R vs Python reconciliation).
3. **Ollie** validates the "Signal" quality before surfacing to the human user.

## 4. The GitHub Hub Protocol
To ensure version control and project transparency, all work is tracked via the [HelixOS Repository](https://github.com/yeqin4814/HelixOS).

- **Issues as Briefs**: High-level objectives should be converted into GitHub Issues for **Ollie** to track.
- **PRs as Review Gates**: All implementation work is submitted via Pull Requests. **Todd** and **Uno** perform review-layer audits before **David** merges.
- **Project Boards**: Use GitHub Projects to visualize the agentic pipeline (To Do → In Agentic Progress → In Review → Merged).

## 5. Engagement Best Practices
- **Explicit Role-Play**: If you want a design review, address **Uno** specifically.
- **Reference Architecture**: Use keywords like "Signal Architecture" or "Mission Control Theme" to trigger established design tokens.
- **Artifact First**: Always request a `walkthrough.md` in the PR description to ensure full auditability.

---

## 6. Engineering Standards (Helix OS Architecture)

To maintain a premium, coherent interface across the platform, the team adheres to these core technical standards:

### A. Avoid Dark Mode (Theme Hardcoding)
- **Standard**: Do NOT use hardcoded dark-mode utility classes (e.g., `bg-slate-950`, `border-slate-800`).
- **Implementation**: Always use Helix OS theme-aware classes (`bg-background`, `bg-muted`, `border-border`, `text-muted-foreground`).
- **Goal**: Ensure every component seamlessly supports **Light**, **Dark**, and **High-Contrast** modes without manual style overrides.

### B. Reusable Component (Modularity First)
- **Standard**: Prioritize modularity and reusability over one-off implementations.
- **Implementation**: Design components to be Layout-Agnostic. Externalize layout concerns (margins, shell positioning) to parent containers.
- **Goal**: Build a library of "Pluggable" UI elements that can be reused across different domain hubs (Research, Marketplace, Quality) with zero side effects.

### C. Typography (Professional Standards)
- **Standard**: Do NOT use italic fonts for UI labels, headers, or buttons.
- **Implementation**: Use consistent font weights (e.g., `font-bold` for emphasis) and avoid `italic` classes across all Marketplace and Core OS modules.
- **Goal**: Maintain a sophisticated, clean, and highly readable interface that aligns with professional Life Sciences standards.
