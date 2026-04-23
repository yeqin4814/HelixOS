# Helix OS - Unified CDO Operating System

**Version**: 1.0 (Active Development)  
**Last Updated**: April 2026  
**Status**: Research Notebook feature verified functional  

---

## Executive Summary

**Helix OS** is an AI-powered, persona-based operating system for Chief Data Officers (CDOs) and their teams in pharmaceutical organizations. It unifies governance, quality, access control, marketplace discovery, research, and policy enforcement into a single, cohesive platform.

### Key Differentiators

- **Signal-First Architecture**: High-density executive dashboards with automated verification loops
- **Governance as Strategy**: Transforms data management into an AI Readiness Foundation
- **Hierarchical Multi-Agent System**: 11 Platform-Level Agents orchestrate 50+ specialized Sub-Agents
- **Persona-Centric Design**: Six distinct UI modes optimized for different user journeys
- **Enterprise-Grade Security**: Built-in RBAC, audit logging, differential privacy, and compliance automation
- **Real-Time Data Quality**: Continuous ML-based anomaly detection and root cause analysis

---

## Platform Architecture

### 5-Layer Architecture

```
┌────────────────────────────────────────────────────────────────┐
│                    PRESENTATION LAYER                           │
│  React 19 (Server/Client Components) + TypeScript + Tailwind   │
├────────────────────────────────────────────────────────────────┤
│                    API/SERVER LAYER                             │
│  Next.js 15 (Server Actions, App Router) + Better Auth          │
├────────────────────────────────────────────────────────────────┤
│              AGENTIC ORCHESTRATION LAYER                         │
│  Mastra Framework + 11 Platform Agents + 50+ Sub-Agents         │
├────────────────────────────────────────────────────────────────┤
│                    DATA LAYER                                   │
│  SQLite (Local) + Turso (Cloud) + OMOP CDM Schema               │
├────────────────────────────────────────────────────────────────┤
│              EXTERNAL INTEGRATIONS                              │
│  PubMed | ClinicalTrials.gov | Cochrane | Snowflake | Azure AD │
└────────────────────────────────────────────────────────────────┘
```

---

## Core Features

### 1. Executive Command Center (Mission Control)
- **KPI Overview**: Real-time governance health signals (Quality Score, Risk, SLA, Value Realized)
- **Risk Heatmap**: Global data risk view by domain (Clinical, Commercial, R&D)
- **Policy Scorecard**: Compliance coverage, access automation, policy adoption metrics
- **Business Value Realization**: ROI tracking for governance investments
- **Rapid Triage & Remediation**: Severity-ranked issue log with automated alerting

### 2. Evidence Center (Research & Evidence Generation)
**Status**: 🔄 Architecture Tiered (Discovery Lab + Evidence Studio)

- **Action-Hub (Portfolio)**: Centralized entry point surfacing all Explorations and Regulatory Studies.
- **Discovery Lab (Exploratory)**: Agile, non-regulatory sandbox for rapid hypothesis testing and in-silico simulation.
- **Evidence Studio (Regulatory)**: High-rigor workbench for formal study management with mandatory Protocol Locking.
- **Research Notebook (Synthesis)**:
    - **Discover Tab**: Multi-source literature search (PubMed, ClinicalTrials.gov, Cochrane).
    - **Review Tab**: Article discovery with rich metadata and relevance scoring.
    - **Synthesize Tab**: Evidence synthesis and narrative generation (eCTD 2.5/2.7).
- **Data Persistence**: Study state and findings persisted in SQLite via OMOP-aligned schema.
- **Performance**: Sub-2000ms search response time with integrated agentic scout missions.

**Key Components**:
- `DiscoverTab.tsx` - Search interface with multi-source capability
- `ReviewTab.tsx` - Findings grid with FindingCard components
- `SynthesizeTab.tsx` - Evidence synthesis workspace
- `useLayoutState.ts` - Client-side tab state with localStorage persistence
- `notebook-actions.ts` - Server actions for findings persistence

### 3. Data Quality Center
- **Continuous Monitoring**: Real-time pipeline health and SLA tracking
- **Automated DQM**: Validation, standardization, drift detection
- **"Fit Library"**: Use-case driven dataset ranking by fitness-for-purpose
- **5 Sub-Agents**:
  - **Watchman**: Metadata freshness, volume anomalies, schema changes
  - **Auditor**: Business rules enforcement, metric tracking, dynamic thresholding
  - **Investigator**: ML-based anomaly detection (XGBoost), chaos engineering
  - **Diagnostician**: SHAP-based explainability, segment analysis, RCA
  - **Governor**: Alert routing, triage workflows, catalog sync, scorecard generation

### 4. Policy Center (Governance Library)
- Centralized policy creation, versioning, and enforcement
- Automated compliance tracking across data domains
- Policy-to-code transformation (executable rules)
- Audit trail with immutable logging

### 5. Access Control (Identity & Permissions)
- **Just-in-Time Access**: Temporary, time-bound permissions with auto-expiration
- **Intelligent Gating**: Risk-based auto-approval for low-risk requests
- **Platform Sync**: Propagate permissions to Snowflake, Databricks, Azure AD, S3
- **Access Certification**: Periodic reviews with manager delegation
- **Separation of Duties**: Automated SoD violation detection
- **Compliance**: SOX, HIPAA, GDPR reporting automation

### 6. Data Marketplace (Asset Discovery & Brokerage)
- **Faceted Search**: Discover datasets, products, and AI models
- **Smart Recommendations**: Proactive asset suggestions based on project stage
- **Live Data Scratchpad**: Preview data utility before requesting full access
- **Dynamic Visualizations**: Decision-grade charts on asset details
- **Protective Masking**: Dynamic column/row-level security during preview
- **Cross-Catalog Federation**: Search Collibra, Alation, and internal catalogs unified

### 7. Business Intelligence (KPI & Metrics)
- **Metrics Computation**: Governance KPIs on configurable schedules
- **Dimensional Analysis**: Break down by domain, team, data product
- **Predictive Analytics**: Time series forecasting (ARIMA, Prophet) for capacity planning
- **Smart Alerting**: Adaptive thresholds, alert deduplication, incident correlation
- **Custom Reports**: Executive summaries, daily/weekly/monthly reporting
- **Optimization**: ROI tracking and improvement recommendations

### 8. AI Agent Registry & Orchestration
- **Agent Lifecycle Management**: Deployment, versioning, rollback
- **Sub-Agent Panel**: Real-time health monitoring (Active, Degraded, Error, Idle)
- **Task Orchestration**: Manual triggers, priority overrides, dependency visualization
- **Business Rules**: Guardrails, scope boundaries, rate limiting
- **Performance Dashboard**: Latency tracking, accuracy metrics, error analysis
- **Cost Tracking**: LLM token usage and compute costs per agent

---

## Hierarchical Multi-Agent System

### 11 Platform-Level Agents

| Agent | Domain | Key Responsibility | Sub-Agents |
|-------|--------|-------------------|-----------|
| **Evidence Agent** | Research | RWE study design, literature synthesis | Researcher, Designer, Analyst, Supervisor, Scribe |
| **Quality Agent** | Data Quality | Automated DQM and observability | Watchman, Auditor, Investigator, Diagnostician, Governor |
| **Access Agent** | Identity & Permissions | JIT access, provisioning, reviews | Gatekeeper, Provisioner, Reviewer, Auditor, Revoker |
| **Policy Agent** | Governance | Policy lifecycle and compliance | Sentinel, Codifier |
| **KPI Agent** | BI & Metrics | Metrics tracking and ROI reporting | Analyst, Forecaster, Alerter, Narrator, Optimizer |
| **Search Agent** | Discovery | Semantic search and federation | Searcher, Indexer, Federated Runner |
| **Insights Agent** | Self-Service Analytics | Intent mapping and simulation | Concierge, Simulator, Artist |
| **Marketplace Agent** | Asset Brokerage | Data procurement and negotiation | Shopper, Broker, Analyst, Guardian, Curator |
| **Registry Agent** | AI Management | Model lifecycle and compliance | Auditor, Benchmarker, Ethicist |
| **Semantic Agent** | Infrastructure | EASL orchestration and context | Modeling, Context, Memory |
| **Team Orchestrator** | Coordination | Multi-agent workflow composition | Decomposer, Executor, Synthesizer |

### Enterprise Agentic Semantic Layer (EASL)

All agents operate within EASL, a unified semantic foundation providing:
- Consistent middleware and telemetry
- Global guardrails and policy enforcement
- Cross-agent knowledge sharing
- Distributed context management

---

## User Personas & Experience Modes

### 1. Management Team (Operations Mode)
**Goal**: Program health and risk oversight at a glance  
**Tools**: Executive Command Center, Risk Heatmap, Policy Scorecard  
**UI Aesthetic**: Modern Data Command with high-contrast cascades and glowing indicators

### 2. Operations Lead (Triage Mode)
**Goal**: Daily execution of DQM, SLA monitoring, incident triage  
**Tools**: Quality Center, Issue Log, Lineage RCA  
**UI Aesthetic**: Action-oriented with high-density grids and split-pane investigation

### 3. Business User (Discovery Mode)
**Goal**: Discover and request access to data assets  
**Tools**: Data Marketplace, Asset Details, Access Requests  
**UI Aesthetic**: Novartis Blue (#006A9E) branded for distinct "Product Lab" feel

### 4. Business Analyst (Insights Mode)
**Goal**: Self-service analytics via parameterized stencils  
**Tools**: Insights Engine, Custom Dashboards, Simulators  
**UI Aesthetic**: Emerald / Slate palette for "Decision Board" workspace

### 5. Scientist (Research Mode)
**Goal**: Generate regulatory-grade evidence, optimize protocols  
**Tools**: Research Notebook, Evidence Synthesis, Trial Simulators  
**UI Aesthetic**: Deep Purple / Indigo with high-precision scientific visualizations

### 6. Compliance Officer (Audit Mode)
**Goal**: Monitor governance health, generate compliance reports  
**Tools**: Policy Center, Access Certification, Audit Logs  
**UI Aesthetic**: Professional grey/blue with immutable audit trail emphasis

---

## Tech Stack

### Frontend
- **React 19** (Server & Client Components)
- **TypeScript** for type safety
- **Tailwind CSS** for responsive design
- **Framer Motion** for animations
- **Recharts** for scientific visualizations (Kaplan-Meier, Forest plots)

### Backend & Framework
- **Next.js 15** (App Router, Server Actions)
- **Better Auth** for authentication & RBAC
- **Mastra Framework** for agent orchestration
- **Ollama** (v0.5.0+) for LLM inference

### Data & Storage
- **SQLite** (local development)
- **Turso** (cloud deployment)
- **OMOP CDM** schema for healthcare data
- **Drizzle ORM** for type-safe queries

### External Integrations
- **PubMed API** - Literature search
- **ClinicalTrials.gov API** - Trial discovery
- **Cochrane API** - Evidence synthesis
- **Snowflake** - Data warehouse
- **Databricks** - Advanced analytics
- **Azure AD** - Enterprise authentication
- **Vercel** - Deployment platform

---

## Database Schema

### Core Tables

**research_notebooks**
```sql
id (UUID)
name (VARCHAR) -- "Active Notebook", "IRB Protocol XYZ"
description (TEXT)
created_at (TIMESTAMP)
updated_at (TIMESTAMP)
```

**research_findings**
```sql
id (UUID)
notebook_id (FK to research_notebooks)
title (VARCHAR)
type (VARCHAR) -- "PubMed", "ClinicalTrial", "Cochrane"
source (VARCHAR)
year (INT)
findings (JSON) -- Rich metadata
entities (JSON) -- Extracted concepts
url (VARCHAR)
created_at (TIMESTAMP)
```

**OMOP CDM Tables** (50+ tables for healthcare data)
- persons, conditions, procedures, observations
- measurements, medications, visit_occurrences
- death, care_sites, providers, source_to_concept_map

---

## Getting Started (Development)

### Prerequisites
- Node.js 18+
- npm/yarn/pnpm/bun
- SQLite or Turso account
- Ollama (for local LLM)

### Installation

```bash
# Clone repository
git clone https://github.com/your-org/helix-os.git
cd helix-os

# Install dependencies
npm install

# Set up environment
cp .env.example .env.local
# Add: PUBMED_API_KEY, OLLAMA_BASE_URL, DATABASE_URL, etc.

# Run dev server
npm run dev
```

### Access Helix OS
- **URL**: http://localhost:3000
- **Default User**: Research Scientist (demo role)
- **Session Unlock**: `sessionStorage.setItem('helix_session_unlocked', 'true')`

### File Structure

```
helix-os/
├── app/                              # Next.js App Router
│   ├── research-notebook/           # Research Notebook page
│   ├── command-center/              # Executive Command Center
│   ├── quality-center/              # Data Quality Center
│   ├── policy-center/               # Governance Library
│   ├── marketplace/                 # Data Marketplace
│   ├── access-control/              # Identity & Permissions
│   ├── insights/                    # Business Analytics
│   ├── layout.tsx                   # Root layout & auth
│   └── page.tsx                     # Landing page
├── components/
│   ├── research-notebook/           # Research Notebook components
│   │   ├── tabs/                   # DiscoverTab, ReviewTab, SynthesizeTab
│   │   ├── layout/                 # Workspace, TabBar
│   │   ├── discovery/              # FindingCard
│   │   └── hooks/                  # useLayoutState
│   ├── command-center/
│   ├── quality-center/
│   └── ... (other modules)
├── lib/
│   ├── actions/                    # Server actions
│   │   ├── research/              # Notebook & finding actions
│   │   ├── quality/               # DQM actions
│   │   └── ... (other modules)
│   ├── agents/                    # Agent definitions
│   │   ├── evidence/              # Research agents
│   │   ├── quality/               # Quality agents
│   │   └── ... (other agents)
│   ├── db/                        # Database & ORM
│   │   ├── schema.ts              # Drizzle schema
│   │   └── client.ts              # DB connection
│   └── utils/                     # Helpers & utilities
├── types/
│   ├── research.ts                # Research domain types
│   ├── agent.ts                   # Agent framework types
│   └── ... (other domains)
├── .env.local                     # Environment variables
├── helix.db                       # Local SQLite (15.8 MB)
├── auth.db                        # Better Auth sessions
├── next.config.ts                 # Next.js config
├── tsconfig.json                  # TypeScript config
└── package.json                   # Dependencies
```

---

## Performance Characteristics

| Metric | Observed | Target |
|--------|----------|--------|
| Page Load Time | 100-150ms | <200ms |
| Tab Navigation | <100ms | <150ms |
| Search (External APIs) | 1,382ms | <2,000ms |
| Database Query | <50ms | <100ms |
| Component Render | <100ms | <200ms |

---

## Security & Compliance

### Built-In Capabilities
- **RBAC**: 6 user roles with persona-specific permissions
- **Audit Logging**: Immutable records of all governance actions
- **Data Masking**: Dynamic column/row-level security
- **Differential Privacy**: Noise injection for sensitive previews
- **Encryption**: End-to-end encryption for sensitive data flows
- **Compliance**: SOX, HIPAA, GDPR, FDA 21 CFR Part 11 ready

### VPC Deployment
- Fully in-VPC with no data egress
- Read-only database credentials
- Zero-trust network architecture

---

## Known Issues & Roadmap

### Current Blockers (Being Fixed)
1. ❌ **search-actions.ts Import Chain**: Import from non-existent `../mastra-pilot/orchestration/access-workflow` (Commented out)
2. ❌ **ResearchCommandPalette**: Disabled in layout.tsx pending search-actions fix

### Q2 2026 Roadmap
- ✅ Research Notebook (Core)
- 🔄 Re-enable disabled components (Fix import chain)
- 📋 Full UI test suite (Jest + Playwright)
- 🚀 Performance optimization (Pagination, caching, indexes)
- 🎨 Additional visualizations (Sequence diagrams, component graphs)
- 🔐 Orchestrator implementation (access-workflow, auth workflows)

---

## Testing & Validation

### Manual Testing Completed
- ✅ Page loads and all tabs render correctly
- ✅ Multi-source search functional (20+ PubMed results verified)
- ✅ Database persistence confirmed (articles in research_findings table)
- ✅ Server actions executing (15+ POST requests, all 200 OK)
- ✅ Tab navigation smooth with animations
- ✅ Session authentication working

### Test Artifacts
- `/RESEARCH_NOTEBOOK_TEST_REPORT.md` - 5000+ word comprehensive report
- `/HELIX_OS_ARCHITECTURE.html` - Interactive system architecture diagram
- `/research-notebook-architecture.html` - Feature-specific architecture diagram

---

## Contributing & Development

### Branch Strategy
- `main` - Production-ready code
- `dev` - Integration branch for features
- `feature/*` - Feature branches with atomic commits

### Code Quality Standards
- TypeScript strict mode enabled
- Tailwind CSS for all styling
- Server Actions for data mutations
- React hooks for component state
- Drizzle ORM for all database queries

### Running Tests
```bash
npm run test              # Unit tests (Jest)
npm run test:e2e          # E2E tests (Playwright)
npm run build             # Production build
npm run lint              # TypeScript & ESLint
```

---

## Support & Documentation

### Internal Resources
- **PRD.md** - Full product requirements document
- **Integration Architecture** - `.claude/integration-architecture.md`
- **Test Reports** - `/RESEARCH_NOTEBOOK_TEST_REPORT.md`

### External Resources
- [Mastra Documentation](https://mastra.ai)
- [Next.js 15 Docs](https://nextjs.org/docs)
- [Better Auth Documentation](https://better-auth.com)
- [Ollama Models](https://ollama.ai/library)

---

## Deployment

### Development
```bash
npm run dev
```

### Production (Vercel)
```bash
npm run build
npm run start
```

### Environment Variables Required
```
DATABASE_URL=sqlite://helix.db
PUBMED_API_KEY=your_key_here
OLLAMA_BASE_URL=http://localhost:11434
BETTER_AUTH_SECRET=your_secret
BETTER_AUTH_URL=https://helix-os.vercel.app/api/auth
```

---

## Version History

| Version | Date | Status | Highlights |
|---------|------|--------|-----------|
| 1.0 | Apr 2026 | Active | Research Notebook tested & functional |
| 0.9 | Mar 2026 | Archive | Initial MVP, auth system, core UI |
| 0.8 | Feb 2026 | Archive | Infrastructure setup, database schema |

---

**Last Updated**: April 15, 2026  
**Maintained By**: Engineering Team  
**License**: Proprietary - Novartis CDO  

For questions or feedback, contact: [your-contact-info]
