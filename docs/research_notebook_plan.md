/# Implementation Plan: Notebook Standalone Module

## Overview
Standalone module for unified scientific discovery, multi-format resource ingestion, and intelligent synthesis.

## Phase 1: Core Scaffolding & Routing
1.  **Dashboard Shell**: Scaffold `/app/research-notebook/page.tsx` with a high-fidelity workspace layout.
2.  **State Management**: Implement `lib/services/research/notebook-service.ts` to manage resource collections using the existing repository pattern.
3.  **App Sidebar Integration**: Add the "Notebook" (Research Notebook) to the main Helix OS navigation.

## Phase 2: Open Notebook MCP Engine (Backbone)
1.  **MCP Integration**: Configure `NexusProvider` to point to the `lfnovo/open-notebook` server (`OPEN_NOTEBOOK_MCP_URL`).
2.  **Tool Mapping**: Expose `create_notebook`, `add_note`, and `search_notes` as high-fidelity server actions (`lib/actions/research/notebook-actions.ts`).
3.  **Semantic RAG**: Implement a search portal in the Research Notebook that leverages the `search_notes` vector index for discovery.

## Phase 3: High-Fidelity Discovery Engine (Literature Oracle)
1.  **Unified Search Hub**: Consolidate PubMed, ArXiv, and General Web search into a single API (`/api/research/discovery`).
2.  **Oracle Agent Integration**: Leverage `lib/agents/discovery` to provide PICO-guided search suggestions.
3.  **Discovery Cards**: Automated UI for converting search results into persistent, semantically tagged "Resource Cards".

## Phase 4: Multi-Format Ingestion Workflow (User-Driven)
1.  **Multi-Uploader**: Implement a drag-and-drop zone for PDF, Word (.docx), and URLs.
2.  **Markup Conversion**: Integrate a backend service (using `MarkItDown`) to convert docs to clean Markdown for the `add_note` MCP tool.
3.  **Citation Manager**: Automatically extract DOIs and reference metadata during ingestion, storing them in the `metadata` field of the Open Notebook note.

## Phase 5: Synthesis & Agentic Reasoning
1.  **Synthesis Roundtable**: Implement a multi-agent workflow that reviews aggregated cards and identifies research gaps.
2.  **Drafting Canvas**: A UI for live drafting of Solution Briefs or Protocol Outlines based on the current notebook collection.
3.  **Thematic Mapping**: Visualizing relationships between different resources in the notebook.

## Phase 5: Seamless Integration (The Export Layer)
1.  **Protocol Export**: Map synthesized outlines to the Protocol Engine's `ProtocolDocument` structure.
2.  **Evidence Sync**: Implement a sync bridge to the Evidence Center, tagging the collection as "Study Context".

## Verification & Guardrails
*   **Verification**: All synthesized claims must be backed by a link to a "Discovery Card".
*   **Security**: Ensure file uploads are scanned for malware and sanitized.
*   **Audit**: Maintain a full audit trail of "Who searched what, when, and from where".
