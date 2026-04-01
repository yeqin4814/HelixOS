# Architecture - HelixOS

**Last updated:** 2026-03-31T11:28:35Z
**Confidence:** High

## System Pattern

- **Hybrid Persistence:** Combines server-side production databases (Postgres, Snowflake) with client-side **Native Local Persisted Territories** (SQLite) for the Research Workbench.
- **Agentic Orchestration:** Modular AI agents (LangGraph-orchestrated) for meta-synthesis, document ingestion, and "Discovery Scouts".

## Core Layers

| Layer | Path | Responsibility |
|-------|------|----------------|
| **UI/Workbench** | `app/*` | Presentation, interactive dashboards |
| **Domain Logic** | `components/domain/*` | Business-specific React components |
| **State Mgt** | `lib/store/*` | Zustand stores for layout, collections, DQM |
| **Action Layer** | `lib/actions/*` | Server actions for DB, AI, and persistence |
| **Logic/Hooks** | `lib/hooks/*` | Reusable React hooks for discovery and search |
| **Persistence** | `lib/database/*` | Database connection pools and initializers |
| **Agentic** | `symphony/*` | Agent roles and task definitions |

## Research Workbench Data Flow

1.  **Ingestion:** `discovery-scout` or `local-file-upload` → `FileIngestionZone` (Component)
2.  **Collection:** `useNativeCollections` (Store) → `addFinding` (Action) → `better-sqlite3` (Persistence)
3.  **Synthesis:** `Meta-Synthesis` (UI) → `synthesizeResearchRoundtable` (Action) → `VaultAgent` (AI) → `Intelligence` (UI/Display)
4.  **Topology:** `DiscoveryGrid` (Component) → `KnowledgeTopologyExplorer` (Graph/View)

## Critical Abstractions

- **Territory:** A localized, high-fidelity SQLite-backed research workspace.
- **Finding Node:** A standardized data structure (`FindingCard`) representing a clinical or scientific insight.
- **Scout:** An autonomous agent for scanning global or local evidence sources.
- **Synthesis:** An AI-generated knowledge map across a collection of findings.
