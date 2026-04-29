# Ghost Brain UX-PRO-MAX Consolidation

The current interface is confusing because of overlapping concepts (Scout vs Discovery, Source Tray vs Notebook). This plan flattens the hierarchy and provides a singular "Zen" mental model.

## 1. The Unified Mental Model: "The Three Pillars"

Instead of "Modes" and "Trays," we use a three-pillar layout:

1.  **The Shelf (Left Sidebar)**: The *ingredients* of the active notebook (Papers, Notes, Uploads).
2.  **The Brain (Central Chat)**: The *agent* you talk to. It knows everything on **The Shelf**.
3.  **The Synthesis (Main Grid/Wiki)**: The *output*. As you chat, the Brain writes to the Wiki.

## 2. Terminology Flattening

| Old Entity | New Identity | Purpose |
|---|---|---|
| Source Tray | **The Shelf** | Staging and persistent evidence for the active notebook. |
| Discovery Mode | **Scout Mode** | Searching *outside* the notebook (World Library). |
| Ask Second Brain | **Brain Chat** | Talking to the *active* notebook (Your Knowledge). |
| Medical/PubMed MCP | **Scouts** | The autonomous agents that find global evidence. |

## 3. Simplified Interaction Loops

### Unified Search (`cmd k`)
-   Users type into a single bar.
-   **Local Strategy**: Default search across your own Library/Shelf.
-   **Global Strategy**: Use `/scout` to search PubMed/Medical MCPs.
-   **Result**: Global findings appear as "Candidate Cards." Click **"Pin to Shelf"** to make them permanent.

### "Second Brain" → Instant Synthesis
-   You don't "Ask the Second Brain." You just **Chat**.
-   The Chat is implicitly grounded in **The Shelf**.
-   When the Brain finds a insight, it creates a **Wiki Note** in the Synthesis area.

## 4. UI Refinement (Visual)

-   **Glassmorphism**: 10-star professional "Quartz" look (Backdrop blur + thin borders).
-   **Typography**: Inter (UI) + Crimson Pro (Reading) for academic soul.
-   **Micro-animations**: "Pinning" items to the Shelf should have a physical "drop" feel.
-   **No Placeholders**: High-fidelity finding cards with real metadata (DOI, citations).

## 5. Implementation Steps

1.  **Rename Components**: Update `SourceTray` to `TheShelf`, and `DiscoveryMode` to `ScoutMode`.
2.  **Unified Input**: Update `GhostCommandCenter` to handle both local and global queries based on context.
3.  **State Consolidation**: Map "Notebook" and "Shelf" into a single `activeNotebook` context to remove the "What is the tray?" confusion.
4.  **Auto-Pinning**: Optionally pin results to the Shelf when they are cited by the Brain.

---

## 📈 Status Tracking

- [x] **Visual Overhaul (Quartz)**: Implemented in Marketplace and Evidence Center.
- [x] **Marketplace Modernization**: Streamlined navigation, cleaned Bento grid, and simplified terminology ("Cart").
- [x] **Evidence Center Modernization**: Full dark-mode audit and Quartz integration.
- [ ] **Rename Components**: Migrate `SourceTray` to `TheShelf`.
- [ ] **Unified Input**: Integrate global/local search into a single command center.

### Does this mental model feel clearer? We'll prioritize the "Unified Input" and the "Shelf" metaphors next.
