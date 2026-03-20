# PRD: Protocol Authoring Agentic Workflow (HelixOS Protocol Engine)

## 1. Introduction/Overview
The Protocol Authoring Agentic Workflow is an advanced AI system designed to move beyond simple generative prompting into an autonomous, iterative engineering process. It utilizes multiple specialized AI agents collaborating via **LangGraph** to plan, draft, review, and refine complex documents—specifically **Clinical Trial Protocols**—with a focus on professional traceability and scientific accuracy.

This workflow replaces linear drafting with an active "Thought-Action-Observation" loop, providing a professional "Methods Log" and requiring human-in-the-loop (HITL) review only at critical architectural gates.

## 2. Goals
- **Autonomous Orchestration**: Implement a LangGraph-based state machine to coordinate specialized agents.
- **Hierarchical Drafting**: Enable parallel drafting of protocol sections with automatic synthesis and consistency checking.
- **Iterative Refinement**: Automate a "Critique-and-Refine" loop where a Validator agent enforces regulatory and template standards.
- **Human-in-the-Loop Transparency**: Provide a high-fidelity interface for humans to review agent assumptions, tool-use logs, and change history.
- **MCP Integration**: Connect agents to real-time external tools for data grounding (PubMed, ClinicalTrials.gov, Internal Libraries).
- **Future-Proofing**: Design for seamless future integration into the **Evidence Center** for RWE study protocols.

## 3. User Stories

### US-001: Objective-to-Task Decomposition (Planner)
**Description:** As a Research Scientist, I want to define my protocol goals (e.g., "Phase III for Drug X") so the system can decompose the large task into a structured execution plan.

**Acceptance Criteria:**
- [ ] User provides objective, success criteria, and constraints.
- [ ] **Planner Agent** generates a multi-step task list (Decomposition).
- [ ] System identifies necessary tools (MCP) and agent roles for each sub-task.
- [ ] Typecheck/lint passes.

### US-002: Autonomous Multi-Agent Drafting (Researcher & Drafter)
**Description:** As a Research Scientist, I want specialized agents to research and draft protocol sections in parallel.

**Acceptance Criteria:**
- [ ] **Researcher Agent** fetches real-time data using search tools (PubMed, etc.).
- [ ] **Drafting Agent** generates content based on researched facts and provided templates.
- [ ] Multiple sections can be drafted simultaneously with context sharing.
- [ ] All claims are linked to specific tool-retrieved sources.
- [ ] Typecheck/lint passes.
- [ ] Verify in browser using dev-browser skill.

### US-003: Iterative Critique and Validation (Critique & Validator)
**Description:** As a Research Scientist, I want the system to autonomously review and refine drafts before presenting them to me.

**Acceptance Criteria:**
- [ ] **Critique Agent** identifies inconsistencies and gaps in the initial draft.
- [ ] **Validator Agent** checks the draft against regulatory standards (FDA/EMA) and internal templates.
- [ ] Workflow loops back to Drafter with specific improvement instructions (up to 3-5 iterations).
- [ ] System reports a "Quality/Compliance Score" for the final iteration.
- [ ] Typecheck/lint passes.

### US-004: Human-in-the-Loop Review Console
**Description:** As a Research Scientist, I want to review the final draft along with the "Thought Log" and assumptions made by the agents.

**Acceptance Criteria:**
- [ ] UI displays the final protocol side-by-side with an "Agent Methods Log."
- [ ] Log includes: tool calls, assumptions, and revision history (Who changed what and why).
- [ ] User can provide manual edits or "Return to Loop" with specific feedback.
- [ ] **Final Sign-off**: User must explicitly "Approve & Lock" the protocol.
- [ ] Verify in browser using dev-browser skill.

## 4. Functional Requirements
- **FR-1**: The system must use **LangGraph** for orchestration of the state machine.
- **FR-2**: The "Refinement Loop" must be configurable (e.g., 3-5 iterations max or threshold-based).
- **FR-3**: All agent tool-calls must be logged in the Persistent State for traceability.
- **FR-4**: The Drafting Agent must use **Structured Output** (Zod-aligned) to ensure template compliance.
- **FR-5**: The system must support document export (Markdown/PDF/DOCX) with a bidirectional audit trail.

## 5. Non-Goals
- **No Self-Publishing**: No protocol can be finalized without a human signature.
- **No Direct RWE Integration (Phase 1)**: Initial focus is standalone Protocol Engine; Evidence Center integration is a downstream roadmap item.
- **No Ad-hoc Model Selection by Agents**: All agents use predefined model tiers from `voltagent-config` (fast, default, reasoning).

## 6. Design Considerations
- **Orchestration Dashboard**: A "Flywheel" visualization showing the current agent loop (Planning -> Research -> Drafting -> Critique -> Review).
- **Review Console**: A document editor interface with floating "Agent Comments" representing the Critique Agent's feedback.

## 7. Technical Considerations
- **Framework**: LangGraph.js for State and Node management.
- **State Schema**: Use `HelixBaseState` with extended fields for `methodsLog` and `refinementCount`.
- **Concurrency**: Support parallel Node execution for multi-section drafting.

## 8. Success Metrics
- **Drafting Speed**: Reduce initial draft time for a complex Phase III protocol from days to < 1 hour.
- **Accuracy**: Achieve >= 90% compliance with internal protocol templates on the first human-facing draft.
- **Traceability**: 100% of factual claims backed by a tool-log or source reference.

## 9. Open Questions
- How do we handle "conflicting" feedback between the Critique Agent and external regulatory templates?
- Should the "Planner Agent" be allowed to modify the workflow structure dynamically during execution?
