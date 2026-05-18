# HELIX OS - Unified CDO Operating System

**Version**: 1.0 | **Status**: Active Development | **Last Updated**: May 10, 2026

An AI-powered, persona-based operating system for Chief Data Officers and pharmaceutical governance teams.

## 📊 Quick Links to Documentation

### Presentations & Overviews
- **[HELIX_OS_Overview.pptx](./HELIX_OS_Overview.pptx)** - 18-slide executive presentation
- **[HELIX_OS_OVERVIEW.md](./HELIX_OS_OVERVIEW.md)** - Comprehensive written overview (5000+ words)
- **[HELIX_OS_ARCHITECTURE.html](./HELIX_OS_ARCHITECTURE.html)** - Interactive system architecture diagram

### Implementation Details
- **[docs/product/PRD.md](./docs/product/PRD.md)** - Full product requirements document
- **[RESEARCH_NOTEBOOK_TEST_REPORT.md](./RESEARCH_NOTEBOOK_TEST_REPORT.md)** - Comprehensive testing results (5000+ words)
- **[.claude/integration-architecture.md](./.claude/integration-architecture.md)** - Technical architecture deep-dive

## 🚀 Getting Started (Development)

### Prerequisites
- Node.js 18+
- npm/yarn/pnpm/bun
- SQLite or Turso database

### Quick Start

```bash
# Clone and install
git clone https://github.com/your-org/helix-os.git
cd helix-os
npm install

# Setup environment
cp .env.example .env.local
# Add your API keys (PUBMED_API_KEY, OLLAMA_BASE_URL, DATABASE_URL, etc.)
# Optional agent runtime URLs for CopilotKit / AG-UI integration:
# SIGNAL_FEED_AGENT_URL, SAFETY_AGENT_URL, JARVIS_AGENT_URL, PROTOCOL_ENGINE_AGENT_URL

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

**Default User**: Research Scientist (demo role)

## 🏗️ Architecture Overview

### 5-Layer Architecture
```
Presentation Layer    → React 19 + TypeScript + Tailwind CSS
API/Server Layer      → Next.js 16.1.6 + Better Auth
Orchestration Layer   → Mastra + 11 Agents + 50+ Sub-Agents
Data Layer            → SQLite (Dev) + Turso (Cloud) + OMOP CDM
Integrations          → PubMed, ClinicalTrials, Snowflake, Azure AD
```

### Key Features
- ✅ **Dossier Suite** - Zen-Science evidence lifecycle (Surveillance → Synthesis → Authoring)
- ✅ **Research Notebook** - Multi-source literature discovery across PubMed, ClinicalTrials.gov, Cochrane, and Semantic Scholar with notebook screening and synthesis flows
- ✅ **Safety Workspace** - Pharmacovigilance signal review with Discovery, Review & Validate, Reports, and a suggest-only Safety Agent
- ✅ **Insight Center** - Zone-driven business and clinical decision workspaces with evidence handoff into Evidence Center
- ✅ **Agent Runtime** - CopilotKit + AG-UI runtime endpoint for Helix agents, local fallback agents, and authenticated frontend orchestration
- 📊 **Quality Center** - Automated data quality management
- 🔐 **Access Control** - Just-in-time permissions with RBAC
- 🛒 **Data Marketplace** - Asset discovery and brokerage
- 📈 **KPI & Metrics** - Business intelligence and reporting
- 🤖 **Agent Orchestration** - 11 platform agents + 50+ sub-agents

## 📋 Tech Stack

**Frontend**: React 19, TypeScript, Tailwind CSS, Framer Motion, Recharts  
**Backend**: Next.js 16.1.6, Better Auth, Mastra Framework, CopilotKit Runtime, AG-UI  
**Data**: SQLite/Turso, OMOP CDM, Drizzle ORM  
**LLM**: Ollama (v0.5.0+) with Gemma-4, Qwen3.5  

## 🎯 For Different Audiences

### Executives & Decision-Makers
→ Start with **HELIX_OS_Overview.pptx** (18 slides, ~30 min)

### Technical Teams
→ Read **docs/product/PRD.md** + **HELIX_OS_ARCHITECTURE.html**

### Product Managers
→ Review **HELIX_OS_OVERVIEW.md** + **RESEARCH_NOTEBOOK_TEST_REPORT.md**

### Developers
→ Check **Getting Started** section + `app/` and `components/` folders

## 📁 Project Structure

```
helix-os/
├── app/                           # Next.js App Router
│   ├── notebook/                  # Research Notebook feature
│   ├── safety/                    # Pharmacovigilance signal workspace
│   ├── command-center/            # Executive dashboard
│   ├── quality/                   # Data quality module
│   └── ... (other modules)
├── components/                    # React components
├── lib/                          # Server actions, agents, utilities
├── types/                        # TypeScript type definitions
├── HELIX_OS_Overview.pptx        # Presentation deck
├── HELIX_OS_OVERVIEW.md          # Comprehensive overview
├── HELIX_OS_ARCHITECTURE.html    # Architecture diagram
├── docs/product/PRD.md           # Product requirements
└── helix.db                      # SQLite database
```

## ✅ Status

### Completed
- ✅ Dossier Suite (Zen-Science implementation)
- ✅ Research Notebook (discover, review-screening, and synthesize flows stabilized)
- ✅ Safety Signal Workspace MVP (Phases 8-12 complete, 148/148 Safety tests passing)
- ✅ Insight Center decision workspaces (business queue, clinical lifecycle, memo workbench)
- ✅ CopilotKit runtime foundation (`/api/copilotkit`) with authenticated agent routing
- ✅ Basic authentication & RBAC
- ✅ Database schema & OMOP CDM integration
- ✅ Comprehensive documentation & diagrams

### In Progress
- 🔄 Quality Center (5 sub-agents)
- 🔄 Access Control workflows
- 🔄 Data Marketplace

### Roadmap (Q2 2026)
- 📋 Full UI test suite (Jest + Playwright)
- 🚀 Performance optimization
- 🔐 Complete orchestrator implementation
- 📊 Advanced visualizations

## 📊 Performance

| Metric | Observed | Target |
|--------|----------|--------|
| Page Load | 100-150ms | <200ms |
| Search (External APIs) | 1,382ms | <2,000ms |
| Database Query | <50ms | <100ms |
| Component Render | <100ms | <200ms |

## 🔒 Security & Compliance

- **Enterprise RBAC**: 6 persona-specific permission profiles
- **Audit Logging**: Immutable records of all actions
- **Data Masking**: Dynamic column/row-level security
- **Compliance**: SOX, HIPAA, GDPR, FDA 21 CFR Part 11 ready
- **Deployment**: VPC-ready with zero-trust architecture

## 📚 Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Mastra Framework](https://mastra.ai)
- [Better Auth](https://better-auth.com)
- [Ollama Models](https://ollama.ai)

## 📧 Support

For detailed information:
- Review the comprehensive **HELIX_OS_OVERVIEW.md** document
- Check **RESEARCH_NOTEBOOK_TEST_REPORT.md** for implementation details
- Consult **docs/product/PRD.md** for complete specifications

---

**Built with**: Next.js 16, React 19, Mastra Framework, CopilotKit Runtime  
**Database**: SQLite (dev) + Turso (production)  
**Status**: Active Development  
**License**: Proprietary (Novartis CDO)
