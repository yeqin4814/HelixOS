# Symphony Agent Lab

This is an isolated, world-class development portal for observing the **Helix OS Agent Team** (Todd, Ollie, Rob, David) and their **Unified Brain** interactions.

### Why this exists
To maintain architectural purity, we have decoupled the development and orchestration monitoring from the actual clinical platform. This ensures that:
-   **No Mixing of Concerns**: Dev-only telemetry doesn't pollute the production Command Center.
-   **Security**: Agent logic and mission states are kept in a separate, isolated portal.
-   **Performance**: The main platform stays lean while the dev portal handles complex graph visualizations.

### Features
-   **Mission Control**: Real-time heartbeat monitoring of Todd, Ollie, Rob, and David.
-   **Cognitive Graph**: Visualized provenance of why code changes were made.
-   **HIL Event Stream**: Human-in-the-loop observation of agentic decision paths.

### How to use
Simply open `index.html` in your browser.

> [!NOTE]
> This portal connects to the local **Unified Brain MCP** at `http://localhost:3001/mcp` for real-time telemetry if available.
