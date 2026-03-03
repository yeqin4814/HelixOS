# Design Document: JARVIS CDO Mission Control Canvas

**Date**: 2026-03-03
**Status**: Validated (Brainstorming Phase Complete)
**Objective**: To create a futuristic, "Minority Report" style spatial operating environment for a Pharmaceutical Chief Data Officer, bridging high-level strategic goals with autonomous agentic execution.

---

## 1. Vision & Navigation Model

The environment uses a **Semantic Depth Navigation (Zoom & Reveal)** model. Instead of navigating pages, the CDO "dives" into data clusters to reveal progressively granular context.

### The Tri-Layer Spatial Ecosystem:

1.  **Layer 1: The Strategic Constellation (Vision Layer)**
    *   **Focus**: Board-level mandates (e.g., "Accelerate Oncology Launch", "Precision Medicine Scale").
    *   **UI Components**: Large, glassmorphic **Strategic Pillar** containers floating in high-contrast space.
    *   **Metrics**: Embedded ROI nodes showing progress towards enterprise-level KPIs.

2.  **Layer 2: The Tactical Backbone (Velocity Layer)**
    *   **Focus**: The Data Supply Chain (R&D ➔ Clinical ➔ Commercial).
    *   **Interaction**: Zooming into a Pillar physically unfolds it in 3D to reveal the underlying linear pipeline.
    *   **Components**: Hexagonal pods representing key data assets (Genomics Core, Market Share Fact, Phase III Fed).

3.  **Layer 3: The Agentic Sub-Swarm (Engine Layer)**
    *   **Focus**: Autonomous optimization.
    *   **Interaction**: Deep-zooming into a hex pod reveals the internal state of the agents "working" that data.
    *   **Visuals**: Agents as orbiting motes of light (Sentinel, Notebook, DataOps) with frequency-based pulse indicators.

---

## 2. Interaction & Decision Hub

The CDO interacts with JARVIS as an "Exoskeleton for Strategic Decisioning."

### Alerting: The Strategic Nervous System
*   **Visual Ripples**: Low-frequency background noise/ripples emanate from pillars being impacted by downstream data friction.
*   **Contextual Threads**: A JARVIS "Mote" appears near the disturbance. Tapping it reveals an agentic reasoning trace and a proposed remediation tactic.

### The "Pre-Cognitive" Intervention Workflow:
1.  **Simulation Mode**: Selecting an option in the thread shifts the UI atmosphere to **Simulation Amber**.
2.  **Temporal Projection**: The user uses the **Time Dial** (HUD bottom) to see the "ghost" impact of the proposal on future ROI metrics.
3.  **Visual Endorsement (The Gesture)**: The proposal manifests as a **Ghost Tactic Node**. 
4.  **The Commit**: The CDO completes the action by physically dragging the Ghost Node into the center of the relevant Strategic Pillar.
5.  **Crystallization**: The node merges and turns solid indigo, signaling code/config commit to the **EASL (Enterprise Agentic Semantic Layer)**.

---

## 3. Technical Requirements

### Frontend (Next.js 14 + Tailwind v4 + React Flow)
*   **Dynamic Viewport**: Custom camera logic for semantic zooming thresholds.
*   **Shader Effects**: Grainy noise background with dynamic distortion for ripples.
*   **Animations**: Framer Motion for pillar unfolding and crystallization effects.

### Backend (EASL & HTAP)
*   **Simulation Engine**: A temporal projection service to calculate ghost-metric deltas.
*   **Action Commits**: API hooks for the "Blessing" gesture to trigger agentic workflow executions.

---

## 4. Multi-Persona Support

While the **CDO** focuses on ROI and Vision, the design framework supports:
*   **Head of Governance**: A "Safety & Policy" skin focusing on compliance gaps and residency lockdowns.
*   **Head of Quality**: A "refinery" skin focusing on freshness lag, lineage drifts, and observability metrics.
