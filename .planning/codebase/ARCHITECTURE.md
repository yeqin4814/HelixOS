# Architecture
last_mapped: 2026-05-01

## Pattern

**Modular Monolith with Turborepo Monorepo** — a single Next.js 14 App Router application backed by a structured package ecosystem. Domain logic is split into independently versioned packages under `packages/domains/`, infrastructure into `packages/core/`. The app shell composes these packages at runtime via a plugin manifest system (`ModuleManifest`).

## Layers

```text
┌──────────────────────────────────────────────────────────────────┐
│                      Browser / Client                            │
│   React components (components/) + Zustand stores (lib/stores/)  │
└───────────────────────────┬──────────────────────────────────────┘
                            │  Server Actions / fetch
                            ▼
┌──────────────────────────────────────────────────────────────────┐
│                   Next.js App Router                             │
│   Pages: app/**/page.tsx                                         │
│   API Routes: app/api/**/route.ts                                │
└──────────┬────────────────────────────────────────────┬──────────┘
           │ Auth guard (lib/api/route-security.ts)      │
           ▼                                             ▼
┌─────────────────────────┐               ┌─────────────────────────┐
│   Service Layer         │               │   Agent Orchestration   │
│   lib/services/         │               │   packages/core/agents/ │
│   packages/domains/*/   │               │   LangGraph graphs      │
│   src/services/         │               │   (JARVIS, evidence,    │
└──────────┬──────────────┘               │   quality, protocol)    │
           │                              └────────────┬────────────┘
           ▼                                           │ LLM calls
┌─────────────────────────┐               ┌───────────▼────────────┐
│   Repository Layer      │               │   External AI APIs     │
│   lib/repositories/     │               │   OpenAI / Anthropic   │
│   packages/core/db/     │               └────────────────────────┘
│   src/repositories/     │
└──────────┬──────────────┘
           ▼
┌──────────────────────────────────────────────────────────────────┐
│                   Database Layer                                  │
│   packages/core/db/src/factory.ts                                │
│   Local: SQLite via LibSQL  |  Remote: Turso (libSQL)            │
└──────────────────────────────────────────────────────────────────┘
```

## Entry Points

| Entry Point | Path | Purpose |
|---|---|---|
| Root layout | `app/layout.tsx` | Mounts all providers (Auth, Theme, Sidebar, Marketplace, Program) |
| Root page | `app/page.tsx` | Redirects based on authenticated persona role |
| API routes | `app/api/**/route.ts` | Next.js API handlers; all guarded via `lib/api/route-security.ts` |
| DB bootstrap | `packages/core/db/src/factory.ts` | Creates LocalDB or RemoteDB via env detection |
| Auth setup | `packages/core/auth/src/auth.ts` | better-auth instance with libSQL adapter |
| Shell layout | `packages/core/shell/src/sidebar-shell.tsx` | Sidebar + Header layout wrapper |

## Key Abstractions

**Persona-based routing** (`app/page.tsx`):
Roles — `business_user`, `scientist`, `operations_lead`, `medtech_user`, `admin` — each route to a different default section. Navigation items are declared with `visibleTo`/`hiddenFrom` in `packages/core/shell/src/sidebar-config.ts`.

**ModuleManifest** (`packages/core/plugins/src/module-manifest.ts`):
Each domain package declares a manifest specifying its id, navigation entries, routes, required packages, and event contracts. Example: `packages/domains/evidence-center/src/module.ts`.

**Agent Orchestrators** (`packages/core/agents/src/`):
LangGraph-based graphs for each major AI workflow:
- `packages/core/agents/src/orchestration/jarvis-graph.ts` — CDO voice/chat assistant
- `packages/core/agents/src/orchestration/evidence-graph.ts` — Evidence study orchestration
- `packages/core/agents/src/orchestration/quality-graph.ts` — Data quality automation
- `packages/core/agents/src/orchestration/reporting-graph.ts` — Report generation
- `packages/core/agents/src/protocol-orchestrator-graph.ts` — Protocol discovery & analysis

**IDatabase Interface** (`packages/core/db/src/types.ts`):
Abstracts LocalDB (SQLite) and RemoteDB (Turso) behind a common interface. Created via `createDatabase()` factory in `packages/core/db/src/factory.ts`.

**Route Security** (`packages/core/auth/src/route-security.ts`, re-exported via `lib/api/route-security.ts`):
`requireAuthenticated()` used in every API route handler to enforce auth before executing business logic.

**Zustand Slice Pattern** (`lib/stores/slices/`):
Protocol store is composed from slices: `protocol-audit-slice.ts`, `protocol-crud-slice.ts`, `protocol-intelligence-slice.ts`, `protocol-nexus-slice.ts`, `protocol-version-slice.ts`.

**Service + Repository Pattern** (`lib/services/`, `lib/repositories/`):
Services own business logic; repositories own data access. Domain packages mirror this: `packages/domains/*/src/services/`, `packages/core/db/src/repositories/`.

## Data Flow

### Authenticated API Request

1. Client component calls `fetch('/api/...')` or triggers a server action
2. `app/api/**/route.ts` — route handler receives request
3. `requireAuthenticated(request)` in `lib/api/route-security.ts` validates session
4. Service function in `lib/services/` or `packages/domains/*/src/services/` executes business logic
5. Repository in `lib/repositories/` or `packages/core/db/src/repositories/` runs DB query
6. Result returned as `NextResponse.json()`

### AI Agent Request (JARVIS example)

1. Client POSTs to `app/api/agents/jarvis/route.ts`
2. Auth guard + Zod schema validation (`directiveSchema`)
3. `processJarvisDirective()` from `packages/core/agents/src/jarvis-orchestrator.ts` invoked
4. LangGraph graph runs nodes: intent classification → tool calls → structured response
5. Structured UI cards returned; client renders via Modal Theater component

### Persona Routing

1. User loads `/` → `app/page.tsx` runs
2. `useAuth()` hook resolves persona from `components/auth-context.tsx`
3. `router.push()` redirects to persona-default route (`/triage-hub`, `/home`, `/marketplace`, or `/command-center`)

## Module Boundaries

| Package | Boundary | Key Exports |
|---|---|---|
| `packages/core/db` | Database abstraction | `createDatabase`, `IDatabase`, schema, migrations |
| `packages/core/auth` | Authentication | `auth`, `requireAuthenticated`, `AuthProvider` |
| `packages/core/agents` | AI orchestration | All agent graphs, orchestrators, `model-invoke` |
| `packages/core/shell` | Navigation/layout | `Sidebar`, `SidebarShell`, `NAVIGATION_ITEMS`, `sidebar-config` |
| `packages/core/plugins` | Module system | `ModuleManifest`, `validateManifest` |
| `packages/core/ui` | UI primitives | Shared design components |
| `packages/domains/evidence-center` | Evidence feature | studies, protocols, clean-room, analytics |
| `packages/domains/jarvis` | JARVIS AI assistant | Voice/chat orchestration |
| `packages/domains/marketplace` | Data marketplace | datasets, products, vendors, connectors |
| `packages/domains/quality` | Data quality | fit assessment, monitoring, lineage |
| `packages/domains/research` | Research tools | notebook, lab, campaigns |
| `packages/domains/triage` | Ops triage hub | Issues, requests |
| `lib/` | App-level re-exports + app-specific logic | Bridges packages to the Next.js app |

## Architectural Constraints

- **Server/Client boundary**: Agent and DB code runs server-side only. Browser webpack fallbacks in `next.config.ts` exclude `fs`, `path`, `crypto`, `async_local_storage`.
- **Auth required on all API routes**: Every `app/api/` route must call `requireAuthenticated()` before processing.
- **Database bootstrap**: DB schema is ensured via `ensureFullSchema()` in `packages/core/db/src/bootstrap.ts` before first query. Bootstrap is idempotent and lazy.
- **Persona filtering**: Navigation items are filtered at render time via `packages/core/shell/src/sidebar-logic.ts`; `visibleTo`/`hiddenFrom` arrays govern visibility.
- **LangGraph externalized**: `serverExternalPackages: ['@langchain/langgraph']` in `next.config.ts` prevents bundling into client bundle.

## Anti-Patterns

### Direct DB access from components
**What happens:** Components calling `db.query()` directly, bypassing the service layer.
**Why it's wrong:** Bypasses auth, validation, and business logic encapsulation.
**Do this instead:** Call an API route or server action that delegates to a service in `lib/services/` → repository in `lib/repositories/`.

### Persona checks in component render logic
**What happens:** Inline `if (role === 'admin')` checks scattered in JSX.
**Why it's wrong:** Duplicates access logic that belongs in `packages/core/shell/src/sidebar-config.ts` and route auth guards.
**Do this instead:** Declare `visibleTo`/`hiddenFrom` in navigation config; use `requireAuthenticated` + role check in API routes.

---

*Architecture analysis: 2026-05-01*
