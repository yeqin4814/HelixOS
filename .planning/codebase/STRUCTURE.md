# Directory Structure
last_mapped: 2026-05-01

## Overview

```
HelixOS/
|-- app/                        # Next.js App Router -- pages and API routes
|   |-- layout.tsx              # Root layout with all providers
|   |-- page.tsx                # Root page (persona-based redirect)
|   |-- api/                    # API route handlers
|   |   |-- agents/             # AI agent endpoints (jarvis, semantic)
|   |   |-- connectors/         # External connectors (athena, snowflake, databricks, collibra)
|   |   |-- evidence/           # Evidence and study APIs
|   |   |-- evidence-center/    # Evidence center APIs (clean-room)
|   |   |-- marketplace/        # Marketplace APIs
|   |   |-- protocols/          # Protocol CRUD APIs
|   |   |-- protocol/           # Protocol discovery/upload
|   |   |-- insights/           # Insights orchestration
|   |   |-- auth/               # better-auth catch-all route
|   |   |-- v1/                 # Versioned REST API (access, assets, quality)
|   |   |-- cron/               # Scheduled jobs
|   |   |-- health/             # Health check
|   |   +-- debug/              # Debug endpoints (dev only)
|   |-- command-center/         # Admin/ops dashboard
|   |-- marketplace/            # Data marketplace (datasets, products, vendors, connectors)
|   |-- ai-model-registry/      # AI model registry
|   |-- evidence-center/        # Evidence studies, cohorts, variables, medtech
|   |-- protocol-engine/        # Protocol canvas, discovery, history
|   |-- research-notebook/      # Research notebook
|   |-- research-lab/           # R&D lab (biomarkers, molecules, campaigns, oracle, simulator)
|   |-- dossier/                # Authoring, data-room, surveillance, synthesis
|   |-- quality/                # Data quality (fit-assessment, lineage, monitoring)
|   |-- governance/             # Governance command center
|   |-- lineage/                # Data lineage and impact reports
|   |-- observability/          # AI observability and nexus benchmark
|   |-- jarvis/                 # JARVIS AI assistant canvas
|   |-- policies/               # Policy management (codified, lifecycle, agents)
|   |-- omop-conversion/        # OMOP data conversion
|   |-- triage-hub/             # Operations triage (ops_lead default)
|   |-- insights/               # Insights orchestration
|   |-- management/             # Partnership management
|   |-- home/                   # Business user home (business_user default)
|   +-- cdo/                    # CDO-specific view
|
|-- components/                 # React UI components
|   |-- atomic/                 # Primitive UI components (design system atoms)
|   |-- auth/                   # Auth UI components
|   |-- dossier/                # Dossier-specific components
|   |-- layout/                 # Shell layout re-exports from packages/core/shell
|   |-- features/               # Feature-area components
|   |   |-- access-request/
|   |   |-- agents/
|   |   |-- ai/
|   |   |-- command-center/
|   |   |-- evidence-center/
|   |   |-- governance/
|   |   |-- insights/
|   |   |-- jarvis/
|   |   |-- marketplace/
|   |   |-- medtech/
|   |   |-- operations/
|   |   |-- policies/
|   |   |-- protocol-engine/
|   |   |-- quality/
|   |   |-- research-notebook/
|   |   |-- semantic/
|   |   +-- voice-agent/
|   |-- auth-context.tsx        # Auth context provider
|   +-- theme-provider.tsx      # Dark/light theme provider
|
|-- lib/                        # App-level business logic (re-exports + app-specific)
|   |-- actions/                # Next.js server actions
|   |-- adapters/               # External system adapters (OMOP, repositories)
|   |-- agents/                 # Agent definitions (research, tools)
|   |-- api/                    # Re-exports route-security from packages/core/auth
|   |-- db/                     # DB re-export from packages/core/db
|   |-- domain/                 # Domain entities, types, value objects, ports
|   |-- hooks/                  # React hooks (domain, research)
|   |-- repositories/           # Data repositories (asset, model, protocol)
|   |-- security/               # Security headers (lib/security/headers.ts)
|   |-- services/               # Business services
|   |-- stores/                 # Zustand stores + slices
|   |   +-- slices/             # Protocol store slices
|   |-- types/                  # Shared TypeScript types
|   |-- use-cases/              # Use case layer
|   |-- auth.ts                 # Re-exports from packages/core/auth
|   |-- env.ts                  # Environment variable access
|   |-- logger.ts               # Application logger
|   +-- utils.ts                # General utilities (cn, etc.)
|
|-- packages/                   # Turborepo monorepo packages
|   |-- core/                   # Infrastructure packages
|   |   |-- agents/             # LangGraph agent graphs and orchestrators
|   |   |-- auth/               # better-auth, libSQL adapter, route-security
|   |   |-- db/                 # Database factory, IDatabase, migrations
|   |   |-- plugins/            # ModuleManifest type + validateManifest
|   |   |-- shell/              # Sidebar, Header, navigation config
|   |   +-- ui/                 # Shared UI components
|   +-- domains/                # Feature domain packages
|       |-- evidence-center/    # module.ts manifest + services/actions/hooks/use-cases
|       |-- jarvis/
|       |-- marketplace/
|       |-- quality/
|       |-- research/
|       +-- triage/
|
|-- design-system/              # Design tokens and system docs
|-- types/                      # Global TypeScript declarations
|-- tests/                      # Playwright e2e tests
|-- scripts/                    # Build and utility scripts
|-- infrastructure/             # Docker and deployment config
|-- public/                     # Static assets
|-- next.config.ts              # Next.js config (standalone output, security headers)
|-- turbo.json                  # Turborepo pipeline
|-- tsconfig.json               # TypeScript configuration
|-- tailwind.config.ts          # Tailwind CSS configuration
|-- vitest.config.ts            # Unit test configuration
+-- playwright.config.ts        # E2E test configuration
```

## Key Locations

| Path | Purpose |
|---|---|
| `app/layout.tsx` | Root layout -- all global providers mounted here |
| `app/page.tsx` | Root redirect -- persona-based routing logic |
| `app/api/` | All API route handlers |
| `packages/core/agents/src/` | All LangGraph agent graphs and orchestrators |
| `packages/core/auth/src/auth.ts` | better-auth instance |
| `packages/core/auth/src/route-security.ts` | requireAuthenticated() guard |
| `packages/core/db/src/factory.ts` | Database factory (LocalDB vs RemoteDB) |
| `packages/core/shell/src/sidebar-config.ts` | Navigation items with persona visibility |
| `packages/core/shell/src/sidebar-logic.ts` | Navigation filtering logic |
| `packages/core/shell/src/sidebar-shell.tsx` | App shell layout |
| `packages/core/plugins/src/module-manifest.ts` | ModuleManifest type contract |
| `packages/domains/evidence-center/src/module.ts` | Example domain module manifest |
| `lib/services/` | App-level service implementations |
| `lib/repositories/` | Data access repositories |
| `lib/stores/slices/` | Zustand store slices (protocol state) |
| `lib/domain/` | Domain entities, ports, value objects |
| `lib/security/headers.ts` | HTTP security headers config |
| `components/features/` | Feature-specific React components |
| `components/atomic/` | Primitive/atom UI components |

## Naming Conventions

**Files:**
- Page files: `page.tsx` (Next.js convention)
- API routes: `route.ts` (Next.js convention)
- React components: `kebab-case.tsx` (e.g., `sidebar-shell.tsx`)
- Hooks: `use-kebab-case.ts` (e.g., `use-evidence-store.ts`)
- Services: `kebab-case-service.ts` (e.g., `marketplace-service.ts`)
- Repositories: `kebab-case-repository.ts` (e.g., `asset-repository.ts`)
- Slices: `kebab-case-slice.ts` (e.g., `protocol-crud-slice.ts`)
- Tests: `*.test.ts` or `*.test.tsx`

**Directories:**
- Feature areas: `kebab-case/` matching route segments
- Domain packages: `packages/domains/<feature-name>/`
- Core packages: `packages/core/<capability>/`

**Variables/Functions:**
- React components: PascalCase
- Hooks: camelCase with `use` prefix
- Services/utilities: camelCase
- Types/interfaces: PascalCase (e.g., ModuleManifest, IDatabase)

## App Routes

| Route | Persona | Section | Description |
|---|---|---|---|
| `/` | all | -- | Redirect to persona default |
| `/home` | business_user | Discover | Business user home dashboard |
| `/command-center` | admin | Discover | Admin/ops command center |
| `/marketplace` | business_user, medtech_user, scientist | Discover | Data marketplace |
| `/ai-model-registry` | business_user, medtech_user, scientist | Discover | AI model registry |
| `/research-notebook` | scientist | Discover | Research notebook |
| `/protocol-engine` | scientist | Workspace | Protocol canvas, discovery, history |
| `/evidence-center` | scientist, medtech_user | Workspace | Evidence studies, cohorts, variables |
| `/dossier` | scientist | Workspace | Authoring, data room, synthesis |
| `/quality` | operations_lead | Workspace | Data quality management |
| `/lineage` | operations_lead | Workspace | Data lineage and impact reports |
| `/omop-conversion` | operations_lead, scientist | Workspace | OMOP data conversion |
| `/evidence-center/medtech` | medtech_user | Workspace | RWD lab |
| `/triage-hub` | operations_lead | Workspace | Triage hub (ops_lead default) |
| `/governance` | operations_lead | Workspace | Governance command center |
| `/observability` | operations_lead | Workspace | AI observability |
| `/jarvis` | -- | -- | JARVIS AI canvas (fullscreen, no sidebar) |
| `/cdo` | -- | -- | CDO view (custom shell) |
| `/policies` | all | -- | Policy management |
| `/insights` | all | -- | Insights orchestration |
| `/management` | all | -- | Partnership management |
| `/api/*` | -- | -- | API routes (server-only) |

---

*Structure analysis: 2026-05-01*
