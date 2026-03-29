# Spec: Standalone Research Notebook Module

## Vision
Transform the existing research and discovery features into a high-fidelity, standalone **Research Notebook** that serves as the "Scientific Intelligence Core" of Helix OS. It will act as a centralized Discovery Lab for both protocol design and RWE study planning.

## Core Features (Priority Order)

### 1. Discovery Engine (Deep Research)
*   **Multi-Source Agnostic Search**: Unified search across PubMed, ArXiv, and General Web (via Perplexity).
*   **PICO-Driven Discovery**: Automated suggestion of search parameters based on PICO frameworks.
*   **Auto-Aggregation**: Saving results as persistent "Source Cards" with semantic metadata.

### 2. Open Notebook MCP Integration (The Backbone)
*   **Persistent Storage**: All research sessions are stored as `notebooks` in the Open Notebook MCP instance.
*   **Semantic Memory**: Leveraging Open Notebook's vector indexing for discovery across resource cards.
*   **Open Source Server**: Full compatibility with the `lfnovo/open-notebook` open source server for self-hosted scientific intelligence.

### 3. Multi-Format Ingestion Workflow
*   **Web Ingestion**: Direct URL crawling and markdown conversion.
*   **Document Ingestion**: PDF/Word parsing and automated extraction of key citations.
*   **Resource Library**: A structured workspace to organize ingested assets before synthesis.

### 4. Synthesis & Intelligence
*   **Discovery Card System**: Extracting findings from sources into structured nuggets of information.
*   **Theme Mapper**: AI-led identification of cross-resource scientific patterns.
*   **Narrative Drafting**: Generating "Solution Briefs" or "Protocol Outlines" derived from discovery data.

### 4. Integration Hub
*   **1-Click Export**: High-fidelity transfer of synthesized protocols to the Protocol Engine.
*   **Evidence Sync**: Pushing research collections to the Evidence Center as persistent study context.

## Architectural Review (Diagram)

```mermaid
graph TD
    subgraph "Helix OS Main"
        A[App Navigation]
    end
    
    subgraph "Research Notebook (Standalone Module)"
        B[Dashboard: Scientific Collection]
        
        subgraph "Ingestion Workflow"
            C1[Web Search / Oracle]
            C2[File Upload: PDF/Word]
            C3[URL Import]
        end
        
        subgraph "Knowledge Processing (via Open Notebook MCP)"
            D1[Notebook Store / SQLite]
            D2[Vector Index / Semantic Search]
            D3[Synthesis Agent Roundtable]
        end
        
        subgraph "Outputs"
            E1[Intelligence Synthesis / Documents]
            E2[API Export to Protocol Engine]
            E3[API Sync to Evidence Center]
        end
    end
    
    A -->|Route: /research-notebook| B
    B --> C1 & C2 & C3
    C1 & C2 & C3 --> D1
    D1 --> D2 --> D3
    D3 --> E1 & E2 & E3
```

## Error & Rescue Map

| Failure Mode | Impact | Rescue Strategy |
| :--- | :--- | :--- |
| **Search API Limit** | Discovery stops | Automatic fallback to cached results + UI warning. |
| **Parser Error (PDF/Word)** | Ingestion fails | Fallback to OCR + raw text extraction mode. |
| **Export Failure** | State loss | Periodic local persistence (IndexedDB) + retry queue. |
| **Hallucinated Synthesis** | Clinical inaccuracy | Citation-first synthesis + Source card traceability. |

## Security & Threat Model
*   **Data Isolation**: Each research notebook is pinned to a specific User/Project scope.
*   **HIPAA Compliance**: No PII ingestion — restricted to scientific literature and public URLs.
*   **Source Integrity**: Verified DOI/ArXiv identity mapping for all aggregated papers.

## Not in Scope (Phase 1)
*   Collaborative live editing (MVP is single-user focused).
*   Video resource ingestion.
*   Automated patent drafting.

## Long-Term Trajectory
The Research Notebook will eventually evolve into a **Scientific Oracle** that can proactively suggest new research gaps based on a user's existing collection.
