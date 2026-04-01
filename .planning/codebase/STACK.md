# Tech Stack - HelixOS

**Last updated:** 2026-03-31T11:28:17Z
**Confidence:** High

## Core Ecosystem

| Dimension | Technology | Rationale |
|-----------|------------|-----------|
| **Runtime** | Node.js | Standard for Next.js and agentic SDKs |
| **Language** | TypeScript ^5 | Strong typing for complex data transformations |
| **Framework** | Next.js 16.1.6 (App Router) | Modern, optimized, built-in routing/API |
| **UI Library** | React 19.2.3 | Latest React features (hooks, transitions) |
| **Styling** | Tailwind CSS ^4 | Utility-first styling with high flexibility |
| **Animations** | Framer Motion ^12 | Premium, fluid UI transitions |
| **Components** | Radix UI | Accessible primitives |
| **Icons** | Lucide React | Clean, scalable iconography |

## AI & Agentic Infrastructure

| Category | Library | Purpose |
|----------|---------|---------|
| **Core AI** | `ai` ^6.0.79 | Vercel AI SDK for model-agnostic chat/streaming |
| **Orchestration**| LangChain / LangGraph | Complex agentic workflows and stateful graphs |
| **Agent Framework**| Microsoft Agent Framework | Specialized agent roles and coordination |
| **Domain SDK** | `mastra` ^1.3.7 | Additional agentic primitives |
| **Provider SDKs** | `@ai-sdk/google`, `@ai-sdk/openai` | Direct access to SOTA models |

## Data Persistence & Storage

| Layer | System | Details |
|-------|--------|---------|
| **Local Database** | `better-sqlite3` | Native persistence for local research workbench |
| **Production DB** | `pg`, `Snowflake` | Hardened clinical data storage / warehousing |
| **ORM/Client** | `libsql/client` | Turso-compatible client for distributed SQLite |
| **State Management**| `zustand` | Lightweight, decoupled global state |

## Utilities & Processing

| Domain | Libraries |
|--------|-----------|
| **Bioinformatics** | `papaparse`, `pdf-parse` | Clinical document parsing |
| **Office Docs** | `docx`, `mammoth` | Word document ingestion/export |
| **Archive Mgt** | `jszip` | Handling compressed research bundles |
| **Date/Time** | `date-fns` | Robust temporal logic |
| **Validation** | `zod` | Runtime schema validation |

## 🧪 Testing Stack

- **Unit/Integration:** `vitest`
- **E2E/Browser:** `playwright`
- **React Testing:** `@testing-library/react`
- **Environment:** `jsdom`
