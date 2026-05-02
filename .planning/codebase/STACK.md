# Technology Stack
last_mapped: 2026-05-01

## Runtime & Language

**Primary Language:** TypeScript ^5 (strict mode, `ES2017` target)
**Secondary:** JavaScript (compiled outputs, legacy `.js` maps)
**Runtime:** Node.js (no explicit engine pin in `package.json`)
**Package Manager:** npm@11.6.2 (lockfile: `package-lock.json`)
**Module Resolution:** `bundler` (tsconfig.json)

## Frameworks

| Framework | Version | Purpose |
|-----------|---------|---------|
| Next.js | 16.1.6 | Full-stack React framework, App Router, standalone output |
| React | 19.2.3 | UI rendering |
| Tailwind CSS | ^4 | Utility-first styling |
| PostCSS | ^4 via `@tailwindcss/postcss` | CSS processing |

**Output mode:** `standalone` — Docker-ready builds (`next.config.ts`)
**Turbopack:** enabled for local dev via `next.config.ts` `turbopack` block

## Key Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `ai` (Vercel AI SDK) | ^6.0.79 | Unified LLM streaming and generation |
| `@ai-sdk/google` | ^3.0.22 | Google Gemini provider |
| `@ai-sdk/openai` | ^3.0.26 | OpenAI provider |
| `@langchain/core` | ^1.1.41 | LangChain base primitives |
| `@langchain/langgraph` | ^1.2.9 | Agent graph orchestration |
| `@langchain/google-genai` | ^2.1.26 | LangChain Google Gemini |
| `@langchain/openai` | ^1.3.0 | LangChain OpenAI |
| `@voltagent/core` | ^2.3.5 | VoltAgent framework |
| `@microsoft/agent-framework` | ^0.0.1-beta | Microsoft agent framework |
| `better-auth` | ^1.4.18 | Authentication |
| `@libsql/client` | ^0.17.0 | LibSQL/Turso database client |
| `better-sqlite3` | ^12.6.2 | Local SQLite client |
| `pg` | ^8.20.0 | PostgreSQL client |
| `snowflake-sdk` | ^2.3.4 | Snowflake data warehouse |
| `langfuse` | ^3.38.20 | AI observability and tracing |
| `langfuse-langchain` | ^3.38.20 | Langfuse LangChain callback handler |
| `zod` | ^3.23.8 | Schema validation |
| `zustand` | ^5.0.12 | Client-side state management |
| `framer-motion` | ^12.33.0 | UI animations |
| `@radix-ui/react-dialog` | ^1.1.15 | Accessible dialog primitives |
| `@radix-ui/react-popover` | ^1.1.15 | Accessible popover primitives |
| `lucide-react` | ^0.563.0 | Icon library |
| `recharts` | ^3.7.0 | Chart components |
| `d3` | ^7.9.0 | Data visualization primitives |
| `three` | ^0.183.2 | 3D rendering |
| `@react-three/fiber` | ^9.5.0 | React renderer for Three.js |
| `reactflow` | ^11.11.4 | Node-based flow diagrams |
| `resend` | ^6.9.3 | Transactional email delivery |
| `@linear/sdk` | ^30.0.0 | Linear project management API |
| `graphql-request` | ^7.1.2 | GraphQL client |
| `axios` | ^1.7.9 | HTTP client |
| `next-themes` | ^0.4.6 | Dark/light theme support |
| `mermaid` | ^11.14.0 | Diagram rendering |
| `react-markdown` | ^10.1.0 | Markdown rendering |
| `papaparse` | ^5.5.3 | CSV parsing |
| `pdf-parse` | ^2.4.5 | PDF extraction |
| `mammoth` | ^1.12.0 | DOCX extraction |
| `docx` | ^9.5.1 | DOCX generation |
| `pptxgenjs` | ^4.0.1 | PPTX generation |
| `jszip` | ^3.10.1 | ZIP handling |
| `uuid` | ^9.0.1 | UUID generation |
| `date-fns` | ^4.1.0 | Date utilities |
| `yaml` | ^2.7.0 | YAML parsing |
| `gray-matter` | ^4.0.3 | Front-matter parsing |

## Build & Tooling

| Tool | Version | Purpose |
|------|---------|---------|
| Turborepo | ^2.9.6 | Monorepo task orchestration |
| Changesets | (workspace) | Versioning and changelog |
| Vitest | ^4.0.18 | Unit and integration tests |
| Playwright | 1.58.2 | End-to-end testing |
| ESLint | ^9 | Linting (`eslint.config.mjs`) |
| TypeScript | ^5 | Type checking |
| `@vitejs/plugin-react` | ^5.1.3 | React plugin for Vitest |
| `babel-plugin-react-compiler` | ^1.0.0 | React compiler optimization |
| `tsx` / `ts-node` | ^10.9.2 | DB script execution |
| `dotenv` | ^16.4.5 | `.env` loading for scripts |

**Monorepo workspace layout:**
- `packages/core/*` — shared packages: `db`, `agents`, `auth`, `domain`, `plugins`
- `packages/domains/*` — domain packages (e.g., `evidence-center`)
- `packages/suites/*` — feature suites
- `packages/tools/*` — tooling packages

**Build scripts (package.json):**
- `npm run build` — Next.js production build
- `npm run analyze` — Bundle analysis (`ANALYZE=true`)
- `npm run release` — Turbo build + Changesets publish
- `npm run deploy:prod` — DB sync + Vercel deploy
- `npm run deploy:blackwell` — Bootstrap + build + start (self-hosted)

**Database scripts (`scripts/db/`):**
- `db:sync` / `db:sync:prod` — Sync EASL schema to Turso
- `db:seed:local` / `db:seed:prod` — Seed data
- `db:bootstrap:blackwell` — Bootstrap on Blackwell hardware

## Configuration

**Config files:**
- `next.config.ts` — Standalone output, security headers, Turbopack, webpack fallbacks for Node builtins
- `tsconfig.json` — Strict TypeScript, path aliases for `@/*` and `@helix/*` packages
- `tailwind.config.ts` — CSS variable design tokens, Fira Code / Fira Sans typography
- `vitest.config.ts` — Node environment, includes `tests/**` and `lib/**`
- `playwright.config.ts` — E2E test config
- `eslint.config.mjs` — ESLint flat config
- `postcss.config.mjs` — PostCSS with Tailwind

**Path aliases (tsconfig.json):**
```
@/*                    → ./*
@/hooks/*              → ./lib/hooks/*
@/context/*            → ./lib/context/*
@helix/plugins         → ./packages/core/plugins/src
@helix/core-domain     → ./packages/core/domain/src
@helix/core-db         → ./packages/core/db/src
@helix/agents          → ./packages/core/agents/src
@helix/evidence-center → ./packages/domains/evidence-center/src
```

**Environment variable pattern:**
- Dev: `.env.local`
- Prod: `.env.production.local`
- No `.env.example` committed — env vars documented in `HELIX_OS_OVERVIEW.md`

**Key env vars:**
```
# Database
DB_PATH                        # SQLite file path (e.g. file:helix.db)
AUTH_DB_PATH                   # Auth SQLite path (auth.db)
TURSO_DATABASE_URL             # Turso remote DB URL (production)
TURSO_AUTH_TOKEN               # Turso auth token (production)

# AI Providers
LLM_PROVIDER                   # google | openai | ollama | mock
OPENAI_API_KEY
GOOGLE_GENERATIVE_AI_API_KEY
OLLAMA_BASE_URL                # Default: https://ollama.clinivisa.com/v1
OLLAMA_MODEL                   # Default: gemma-4:latest
OLLAMA_REASONING_MODEL         # Default: unsloth/Qwen3.6-35B-A3B-GGUF:UD-Q4_K_M
OLLAMA_TURBO_ENABLED
OLLAMA_TURBO_URL               # TurboQuant sidecar URL

# Observability
LANGFUSE_PUBLIC_KEY
LANGFUSE_SECRET_KEY
LANGFUSE_BASE_URL
LANGFUSE_STRICT_MODE           # Throws on unconfigured calls in dev

# Auth
BETTER_AUTH_SECRET
BETTER_AUTH_URL

# Email
RESEND_API_KEY

# App
NEXT_PUBLIC_APP_URL
NEXT_PUBLIC_DEMO_MODE          # Enables demo mode with fallback auth secret
NEXT_PUBLIC_DEMO_PASSWORD
NODE_ENV
```

**Feature flags (env-based):**
- `BLACKWELL_NATIVE_ENABLED=true` — Blackwell hardware optimizations, host networking
- `OLLAMA_TURBO_ENABLED` — Routes fast-tier requests to TurboQuant sidecar
- `ENABLE_AGENT_MOCK_FALLBACK` — Falls back to mock agents when provider unconfigured
- `DB_AUTO_BOOTSTRAP` — Auto-runs schema bootstrap on first request
- `NEXT_PUBLIC_DEMO_MODE` — Demo environment mode
- `EMBEDDING_SAFE_MODE` — Disables embedding calls for safety
- `LLM_FALLBACK_PROVIDER` — Provider to fall back to on primary failure

---
*Stack analysis: 2026-05-01*
