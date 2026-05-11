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
| `/health` | `GET` | Platform health probe with optional deep and SLO checks |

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

## 6A. CopilotKit Runtime (`/api/copilotkit/`)
Authenticated AG-UI-compatible runtime endpoints used by the frontend for agent streaming, shared state, and runtime discovery.

| Endpoint | Method | Purpose | Key Params |
| :--- | :--- | :--- | :--- |
| `/copilotkit` | `POST` | Main CopilotKit runtime endpoint for agent message routing | AG-UI / CopilotKit runtime payload |
| `/copilotkit/info` | `GET` | Lists registered runtime agents and discovered capabilities | none |

Runtime notes:
- The runtime currently registers `signal-feed`, `safety-agent`, `jarvis`, and `protocol-engine` when the corresponding `*_AGENT_URL` environment variable is set.
- In non-production local development, a fallback agent is exposed when no runtime backends are configured, so the frontend can still exercise the runtime plumbing.

## 6B. Platform Health (`/api/health`)

| Endpoint | Method | Purpose | Key Params |
| :--- | :--- | :--- | :--- |
| `/health` | `GET` | Shallow liveness probe | none |
| `/health?deep=true` | `GET` | Database, LLM, and PubMed subsystem checks | `deep=true` |
| `/health?slo=true` | `GET` | Deep checks plus latency-budget summary | `slo=true` |

## 7. Safety Workspace (`/api/safety/`)
Pharmacovigilance signal detection, review, literature traceability, exports, and operator diagnostics.

| Endpoint | Method | Purpose | Key Params |
| :--- | :--- | :--- | :--- |
| `/imports` | `GET` | List Safety import runs and source versions | none |
| `/imports` | `POST` | Run a FAERS import | import payload (pv_admin only) |
| `/config` | `GET` | Read monitored products, events, and rules | none |
| `/config` | `POST` | Create/update Safety config entities | config payload (pv_admin only) |
| `/signals` | `GET` | List candidate and active Safety signals | none |
| `/signals/[signalId]` | `GET` | Read one signal with detail | `signalId` |
| `/signals/[signalId]` | `PATCH` | Update signal fields such as rationale | `signalId`, patch payload |
| `/signals/[signalId]/transition` | `POST` | Move a signal through controlled workflow states | `signalId`, next state |
| `/signals/[signalId]/literature` | `GET` | Read linked literature for a signal | `signalId` |
| `/signals/[signalId]/literature` | `POST` | Refresh PubMed/PMC monitoring for a signal | `signalId` |
| `/signals/[signalId]/literature/[literatureId]` | `PATCH` | Accept or reject a literature link | `signalId`, `literatureId`, status |
| `/signals/[signalId]/summary-draft` | `POST` | Generate citation-backed AI draft text | `signalId` |
| `/signals/[signalId]/export` | `POST` | Generate PDF or DOCX reviewer export | `signalId`, `format` |
| `/audit` | `GET` | Retrieve human audit history for a signal | `signalId` |
| `/diagnostics` | `GET` | Retrieve operator-facing import and citation diagnostics | none |

Role model:
- Read surfaces: authenticated users, with most Safety review APIs limited to `pv_admin` and `pv_reviewer`
- Configuration mutations and manual import execution: `pv_admin`
- Read-only configuration and imports: `pv_admin`, `pv_reviewer`, `pv_read_only`
