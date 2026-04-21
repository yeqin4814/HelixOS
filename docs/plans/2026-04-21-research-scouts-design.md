# Design Document: Research Scouts Orchestrator

**Date**: 2026-04-21
**Status**: Draft / Brainstormed
**Topic**: Autonomous Literature Monitoring & Automated Knowledge Growth

## 1. Executive Summary
The Research Scouts Orchestrator is a background agentic service designed to automate the growth of scientific knowledge within the Research Notebook. It moves from a manual "search-and-collect" model to an autonomous "Discovery Campaign" model, leveraging LLM-based ranking and automated synthesis triggers.

## 2. Core Pillars
- **Autonomous Monitoring**: Continuous background scanning of PubMed, ClinicalTrials, and Cochrane.
- **Agentic Grading**: Hybrid scoring combining evidence hierarchy (heuristics) with goal-alignment (semantic LLMs).
- **Threshold-Based Ingestion**: Zero-touch addition for high-confidence finds; triage queue for ambiguous ones.
- **Automated Synthesis**: Triggered updates to Wiki and Knowledge Transfer (KT) documents upon ingestion.

## 3. System Architecture

### 3.1 Scout Configuration
Scouts are defined at the Notebook level through a **"Campaign"** object:
- `id`: Unique identifier.
- `notebook_id`: Parent notebook link.
- `goal_brief`: Natural language description of research intent.
- `tags`: MeSH or local keywords for API querying.
- `source_files`: Optional CSV/JSON metadata for batch topic ingestion.
- `status`: `active` | `paused` | `completed`.

### 3.2 The Grading Engine ("The Grader")
The grader uses a weighted formula to assign a score (0-100) to every discovered finding:
1.  **Semantic Alignment (0.50)**: LLM (Ollama gemma:latest) compares finding abstract vs. `goal_brief`.
2.  **Evidence Quality (0.40)**: Heuristic based on study type (Meta-analysis > RCT > Observational).
3.  **Source Impact (0.10)**: Weighting based on journal impact factor or source authority.

### 3.3 Novelty & Conflict Detection (Category C)
A specialized agent compares high-ranking findings against existing notebook nodes to detect:
- **Supersession**: Newer study replacing an older one with same entities.
- **Contradiction**: Divergent results on the same hypothesis.
- **Novelty**: Zero overlap with current notebook entities.

## 4. User Experience (Refined Minimalism)

### 4.1 Integrated Setup
- **Smart Sidepanel**: A minimalist drawer within the Research Notebook for defining the Campaign.
- **Batch Upload**: Drag-and-drop CSV processing directly into the campaign topic list.

### 4.2 The "Living Manuscript" Feed
- **Auto-Ingest**: Finds with score > 90 are added directly to the finding grid, marked with a temporary `[Scout Ingest]` aura.
- **Triage Queue**: Finds with score 70-90 appear in a "Suggestions" tab/sidebar for one-click approval.
- **Wiki Impact**: A "Sparkle" indicator next to Wiki sections denotes an automated update was performed based on Scout evidence.

## 5. Technical Implementation Details
- **Backend**: Next.js Server Actions for orchestration; Ollama for LLM grading.
- **Persistence**: Update `ResearchNotebook` schema to include `campaigns` and a `discoveredFindings` triage table.
- **Automation**: `WikiAction` trigger integrated into the ingestion pipeline.

## 6. Success Criteria
- Reduction in manual "discovery" time for scientists.
- Improved "Up-to-dateness" of Research Wikis.
- High-precision ingestion (low noise in the >90 threshold).
