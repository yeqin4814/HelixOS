# Implementation Plan: Evidence Center Workbench V3 (Strategic Modeling)

## Objective
Transform the cluttered, column-based Study Canvas into a high-level, node-based "Visual Logic Map" guided by a Strategic Sidebar.

## Design Principles
1. **Horizontal Freedom**: Remove the vertical sidebar to maximize horizontal space for modeling.
2. **Node-based Logic**: Use a visual map for PICO (Population, Intervention, Comparator, Outcome) to emphasize causality.
3. **Strategic Critique**: The Evidence Agent provides real-time feedback in a dedicated right sidebar, ensuring a consistent dashboard layout.
4. **No Overflow**: Use scroll-locked containers and a zoomable/pannable canvas to manage complexity.

## Proposed Components

### 1. `WorkbenchHeader`
- Minimalist horizontal tabs: `Canvas`, `Data Sandbox`, `Causal Analysis`.
- Replaces `EvidenceSidebar` when in "Workbench" mode.

### 2. `VisualLogicCanvas`
- Central workspace.
- Nodes: 
    - **Population Node**: Inclusion/Exclusion criteria snippets.
    - **Intervention Node**: Product selection.
    - **Comparator Node**: SOC/Placebo.
    - **Outcome Node**: Endpoints (OS, PFS).
- Connected by "Logic Flows" (SVG lines).

### 3. `StrategicCritiqueSidebar`
- Replaces the bottom drawer pattern for this view.
- Real-time alerts (e.g., "Comparator mismatch for Payer requirement").
- Strategy Alignment Meter (re-used from Landing V3).

## Implementation Steps

### Phase 1: Navigation Refactor
- Update `app/evidence-center/page.tsx` to conditionally render `WorkbenchHeader` instead of `EvidenceSidebar`.

### Phase 2: Visual Canvas Foundation
- Create `VisualLogicCanvas.tsx`.
- Implement basic node dragging/connecting (using Framer Motion or a simple SVG layer).

### Phase 3: Agentic Integration
- Create `StrategicCritiqueSidebar.tsx`.
- Connect to the existing `evidence-actions.ts` for strategy checks.

### Phase 4: Polish
- Implement "No Overflow" guards (max-heights, flex-shrunk components).
- Add "Liquid Glass" styling.
