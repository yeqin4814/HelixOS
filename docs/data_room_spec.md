# Implementation Spec: Helix OS "Data Room" Module

## 1. Executive Summary
The **Data Room** is a centralized, platform-wide singleton designed to solve "Scientific Asset Fragmentation." It provides a unified vault for high-fidelity figures, tables, and raw data extracted during the evidence lifecycle. 

**Goal**: Move from "local files in folders" to "globally addressable scientific assets."

---

## 2. Core Architecture

### 2.1 The Asset Singleton Model
Every asset in the Data Room is a **Scientific Object** with the following schema:
- **UID**: Global unique identifier (e.g., `asset_onco_001`).
- **Type**: `Table` | `Figure` | `RawData` | `Formula`.
- **Source Context**: Direct link to the source PDF/URL + Page Number + Snippet.
- **Agent Attribution**: Which agent extracted it (e.g., `appraiser_v2`) and the confidence score.
- **Verification Status**: `Draft` | `AI-Verified` | `Human-Approved`.

### 2.2 Global Linking Engine
Instead of copying images into presentations, Helix OS will use **Asset Pointers**. 
- **Live Sync**: If a table is updated with newer trial results in the Data Room, it automatically updates in the **Evidence Dashboard** and the **Outreach Deck**.

---

## 3. Functional Modules

### 3.1 The Ingestion Vault
- **Drag-and-Drop**: Users can drop PDF reports; the **Appraiser** agent automatically scrapes and "nominates" tables for the Data Room.
- **OCR & Sanitization**: Tables are converted into clean JSON/CSV format for easy manipulation in the Research Notebook.

### 3.2 Side-by-Side Review Mode
- **Trust Layer**: A dedicated view where the "Gold Asset" is displayed on the left, and the original source image/PDF is on the right for 1:1 human verification.

### 3.3 The Asset Marketplace (Internal)
- A grid-based gallery where users can filter assets by **Indication**, **Drug Name**, or **P-Value** threshold.

---

## 4. Agentic Integration

### 4.1 "The Librarian" (Manager)
- **Role**: Maintains the Data Room. Identifies duplicate tables and manages version control.
- **Action**: "I see we have two versions of the KEYNOTE-001 trial table. I have archived the 2023 version and promoted the 2025 update."

### 4.2 "The Scout" (Feeder)
- **Role**: Actively searches for new visual evidence (e.g., Kaplan-Meier curves) and pushes them to the "Pending Approval" queue of the Data Room.

---

## 5. UI/UX Vision (Blackwell Aesthetic)
- **Interface**: Glassmorphic "Light Table" view.
- **Interaction**: "Pin to Dossier" — Users can drag an asset from the Data Room directly into a "Strategic Dossier" (as inspired by Weave.Bio).
- **Transparency**: Every asset has a "Pulse" indicator showing its usage across the platform (e.g., "Used in 3 Reports, 1 Deck").

---

## 6. Implementation Roadmap
1. **Phase 1 (Infra)**: Define the Asset Schema and Metadata Store (PostgreSQL + S3).
2. **Phase 2 (Agentic)**: Update **Appraiser** to support `push_to_data_room` tool calls.
3. **Phase 3 (Frontend)**: Build the "Data Room Gallery" and "Side-by-Side Review" components.
4. **Phase 4 (Linking)**: Implement the dynamic pointer system for HTML/Reveal.js decks.
