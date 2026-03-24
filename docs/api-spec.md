# Helix OS API Specification

This document summarizes the core API endpoints of the Helix OS platform, categorized by service pillar.

## 1. Marketplace Service (`/api/marketplace/`)
Provides metadata discovery and vendor/license operations.

| Endpoint | Method | Purpose | Key Params |
| :--- | :--- | :--- | :--- |
| `/metadata` | `GET` | Proxy to OpenMetadata | `path`, `index`, `q` |
| `/vendor` | `GET` | Fetches vendor/license info | `assetFqn` |

## 2. Evidence Generation Service (`/api/rwe/`)
Enables clinical data querying against the OMOP CDM.

| Endpoint | Method | Purpose | Key Params |
| :--- | :--- | :--- | :--- |
| `/query` | `POST` | Executes governed SQL | `queryId`, `studyId` |

*   **prediabetes_patient_condition_counts**: Used in RWE demonstrations for diabetes evidence.
*   **Study Lock**: Only `locked` studies can access outcome-level data.

## 3. Protocol Engineering & Discovery (`/api/protocol/`)
Tools for protocol design, PubMed search, and document upload.

| Endpoint | Method | Purpose | Key Params |
| :--- | :--- | :--- | :--- |
| `/discovery/search` | `POST` | PubMed/CT.gov search | `query` (search term) |
| `/discovery/analyze` | `POST` | AI-driven paper analysis | (TBD) |
| `/upload` | `POST` | Multi-format doc ingestion | `file`, `studyId` |

## 4. Platform & Security
| Endpoint | Method | Purpose |
| :--- | :--- | :--- |
| `/auth/` | `POST`/`GET` | Core authentication routes (NextAuth/BetterAuth) |
| `/v1/access` | `POST` | Data access request lifecycle |

## 5. MedTech Specialized Service (`/api/medtech/`)
Specialized endpoints for device-patient interactivity and multimodal research.
**Restriction**: Requires `medtech_user` persona role.

| Endpoint | Method | Purpose | Key Params |
| :--- | :--- | :--- | :--- |
| `/signal/flux` | `POST` | High-frequency waveform/IoT ingestion | `deviceId`, `fluxType` (ECG/PPG) |
| `/twin/simulate` | `POST` | Digital Twin performance simulation | `cohortId`, `udid`, `duration` |
| `/regulatory/pmcf` | `GET` | Automated PMCF Stencil / CER export | `assetFqn`, `format` (PDF/JSON) |

## 6. Agentic Orchestration (`/api/agents/`)
Internal endpoints for Helix OS autonomous agents.

*   `/athena`: Federated clinical insights.
*   `/nexus`: Multi-agent data quality monitor.
*   `/governance/gate`: Real-time interceptor for high-risk agentic intents.
