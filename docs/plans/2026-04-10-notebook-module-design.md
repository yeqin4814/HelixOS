# Design: Research Notebook for Helix OS

## Overview
The **Research Notebook** module is a standalone Knowledge Management system for scientists, designed to bridge the gap between discovery, R&D, evidence generation, and strategic planning. It prioritizes a minimalist Markdown-first interface backed by a high-fidelity agentic backend.

## Architectural Constraints
- **UI Architecture**: Next.js (React) 3-pane layout with Ghost Intelligence.
- **Persistence**: Git-backed Markdown storage in `/data/notebook`.
- **Inference**: Blackwell Gateway (`gemma-4` for speed, `qwen3.5` for reasoning).
- **Indexing**: Notebook Knowledge Graph (SQLite/ChromaDB).

## Core Pillars

### 1. Unified Timeline (Temporal)
- Every research note and discovery card is pinned to a global timeline.
- Vertical streams for Discovery, R&D, Evidence, and Strategy.

### 2. Evidence Trust Scoring (Qualitative)
- Automated grading of findings based on source reliability and semantic consistency.
- Metadata stored in Markdown frontmatter.

### 3. Knowledge Graph (Relational)
- Implicit mapping of connections between discovery "atoms."
- Visualized in a toggleable high-fidelity sidecar.

### 4. Strategic OKR Linkage (Structural)
- Mapping scientific evidence directly to high-level strategic objectives.
- Automated "Staleness Detection" for strategy documents.

## Implementation Roadmap

### Phase 1: Persistence & Indexing
- Atomic Git commits on save.
- Notebook Graph integration for local data.

### Phase 2: Navigation & UI
- Side-nav integration.
- 3-pane Markdown environment.
- Timeline-first navigation.

### Phase 3: AI Intelligence
- Real-time semantic linking (Graph-Mason).
- Trust Score calculation.
- Knowledge Graph visualization.
