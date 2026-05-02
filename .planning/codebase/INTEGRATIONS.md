# External Integrations
last_mapped: 2026-05-01

## Databases

### Application Data — SQLite / Turso (LibSQL)
- **Local dev:** `better-sqlite3` via `packages/core/db/src/local.ts`, file at `DB_PATH` (default `file:helix.db`)
- **Production:** Turso (remote LibSQL) via `@libsql/client` in `packages/core/db/src/remote.ts`
- **Selection logic:** `packages/core/db/src/factory.ts`
  - `DB_PATH=file:*` → LocalDB
  - `TURSO_DATABASE_URL` + `TURSO_AUTH_TOKEN` present → RemoteDB
  - Production without Turso → throws (no silent fallback)
- **Schema bootstrap:** auto-applied on first request via `packages/core/db/src/bootstrap.ts`
- **Repositories:** `packages/core/db/src/repositories/` (sql-omop, sql-notebook, sql-marketplace, sql-audit, sql-study)

### Auth Database — SQLite / Turso (LibSQL)
- Separate database from app data, managed by `packages/core/auth/src/auth.ts`
- Local: `AUTH_DB_PATH` (default `auth.db`)
- Production: Turso (`TURSO_DATABASE_URL` + `TURSO_AUTH_TOKEN`)
- Custom libsql adapter: `packages/core/auth/src/libsql-adapter.ts`

### PostgreSQL
- Client: `pg ^8.20.0`
- Used in connector adapters (likely Collibra/Athena paths)
- Connection managed per-request via `lib/adapters/`

## Authentication

### BetterAuth
- Package: `better-auth ^1.4.18`
- Config: `packages/core/auth/src/auth.ts` (re-exported via `lib/auth.ts`)
- Plugins: `admin()` (role-based admin access)
- Strategy: Email + password only
- API route: `app/api/auth/[...all]/route.ts`
- Client: `lib/auth-client.ts`
- Env vars:
  - `BETTER_AUTH_SECRET` — signing secret (required in production)
  - `BETTER_AUTH_URL` — base URL (e.g., `https://helix-os.vercel.app/api/auth`)
- Demo mode: uses fallback secret `demo-environment-fallback-secret-123456789` when `NEXT_PUBLIC_DEMO_MODE=true`

## External APIs

### AI / LLM Providers

**Google Gemini**
- SDK: `@ai-sdk/google ^3.0.22`, `@langchain/google-genai ^2.1.26`
- Models: `gemini-1.5-flash` (default fast), configurable via `LLM_PROVIDER=google`
- Key file: `packages/core/agents/src/voltagent-config.ts`
- Auth: `GOOGLE_GENERATIVE_AI_API_KEY`

**OpenAI**
- SDK: `@ai-sdk/openai ^3.0.26`, `@langchain/openai ^1.3.0`
- Key file: `packages/core/agents/src/voltagent-config.ts`
- Auth: `OPENAI_API_KEY`

**Ollama (Self-hosted / Blackwell Gateway)**
- Production endpoint: `https://ollama.clinivisa.com/v1` (Blackwell gateway)
- TurboQuant sidecar: `https://ollama.clinivisa.com/turbo/v1`
- Default models:
  - Fast/default: `gemma-4:latest`
  - Reasoning: `unsloth/Qwen3.6-35B-A3B-GGUF:UD-Q4_K_M`
- Override via `OLLAMA_BASE_URL`, `OLLAMA_MODEL`, `OLLAMA_REASONING_MODEL`, `OLLAMA_TURBO_URL`
- Key file: `packages/core/agents/src/voltagent-config.ts`

### Medical / Clinical APIs

**PubMed**
- Auth: `PUBMED_API_KEY`
- Used in research agent workflows

**UMLS (Unified Medical Language System)**
- Auth: `UMLS_API_KEY`
- Used in terminology/ontology bridging (`lib/adapters/omop/terminology-service.ts`)

**OMOP CDM / Athena Vocabulary**
- Connector: `app/api/connectors/athena/`
- Adapter: `lib/adapters/athena.ts`

### Data Governance & Catalog

**OpenMetadata**
- Adapter: `packages/core/agents/src/tools/open-metadata.ts`
- Env vars: `OPENMETADATA_URL`, `OPENMETADATA_ADMIN_EMAIL`, `OPENMETADATA_ADMIN_PASSWORD`
- Used for data catalog discovery in agent tools

**Collibra**
- Connector: `app/api/connectors/collibra/`
- Adapter: `lib/adapters/collibra.ts`

### Data Warehouses

**Snowflake**
- SDK: `snowflake-sdk ^2.3.4`
- Connector: `app/api/connectors/snowflake/`
- Adapter: `lib/adapters/snowflake.ts`
- Auth: account + username + password (passed per-request in connector calls)
- Safety: destructive SQL statements blocked at connector level

**Databricks**
- No SDK — custom HTTP adapter
- Connector: `app/api/connectors/databricks/`
- Adapter: `lib/adapters/databricks.ts`
- Auth: host + token (passed per-request)
- Supports: Unity Catalog browsing, SQL warehouse execution

**AWS Athena**
- Connector: `app/api/connectors/athena/`
- Adapter: `lib/adapters/athena.ts`

### Email

**Resend**
- Package: `resend ^6.9.3`
- Usage: daily access digest cron job (`app/api/cron/daily-access-digest/route.ts`)
- Sends via REST API (`https://api.resend.com/emails`)
- From address: `Helix OS <onboarding@resend.dev>`
- Auth: `RESEND_API_KEY`

### Project Management

**Linear**
- SDK: `@linear/sdk ^30.0.0`
- Auth: (expected `LINEAR_API_KEY` — not yet confirmed in env scan)
- Used for issue management integrations

### Document Processing

**Docling** (self-hosted)
- Custom document processing service
- Endpoint: `DOCLING_API_URL`
- Used for advanced document parsing

### Agent / Workflow Services

**VoltAgent**
- SDK: `@voltagent/core ^2.3.5`, `@voltagent/logger ^2.0.2`
- Auth: `VOLTAGENT_PUBLIC_KEY`, `VOLTAGENT_SECRET_KEY`
- Key file: `packages/core/agents/src/voltagent-config.ts`

**Steel Browser** (self-hosted headless browser)
- Docker image: `ghcr.io/steel-dev/steel-browser:latest`
- Docker Compose: `docker-compose.steel.yml`
- Ports: `3010` (REST API), `9223` (CDP)
- Auth: `STEEL_API_KEY`, `STEEL_API_URL`, `STEEL_CDP_URL`
- Used for web automation / scraping in agents

**Nexus** (internal service)
- Env: `NEXUS_API_KEY`, `NEXUS_BASE_URL`

**Agent Lightning** (internal service)
- Env: `AGENT_LIGHTNING_URL`

**Unified Brain** (internal service)
- Env: `UNIFIED_BRAIN_URL`

**MCP Services**
- Medical MCP: `MEDICAL_MCP_URL`
- Open Notebook MCP: `OPEN_NOTEBOOK_MCP_URL`

## Infrastructure

### Hosting / Deployment

**Vercel (primary production)**
- Deploy command: `npx vercel --prod --yes` (in `deploy:prod` script)
- Detection: `process.env.VERCEL === "1"`
- Requires Turso DB (enforced in `packages/core/db/src/factory.ts`)

**Docker / Self-hosted (Blackwell)**
- Compose files: `docker-compose.yml`, `docker-compose.prod.yml`, `docker-compose.blackwell.yml`
- Blackwell config: host networking, 8GB Node.js heap (`NODE_OPTIONS=--max-old-space-size=8192`), port 8085
- Health check: `GET /api/health`
- Persistent data: named `sqlite-data` volume mounted at `/app/data`

### Observability

**Langfuse** (AI tracing)
- Package: `langfuse ^3.38.20`, `langfuse-langchain ^3.38.20`
- Bridge: `packages/core/agents/src/observability/langfuse-bridge.ts`
- LangChain callback handler: `packages/core/agents/src/observability/langfuse-bridge.ts` (line 135)
- Guardrail middleware: `packages/core/agents/src/observability/langfuse-guardrail-middleware.ts`
- Trace scorer: `packages/core/agents/src/observability/trace-scorer.ts`
- Auth: `LANGFUSE_PUBLIC_KEY`, `LANGFUSE_SECRET_KEY`, `LANGFUSE_BASE_URL`
- Strict mode: `LANGFUSE_STRICT_MODE=true` throws in dev if unconfigured

**Security Headers**
- Implementation: `lib/security/headers.ts`
- Applied via `next.config.ts` `headers()` async function

## Webhooks / Events

### Cron Jobs
- Daily access digest: `app/api/cron/daily-access-digest/route.ts`
  - Sends email via Resend API
  - Protected by `CRON_SECRET` env var

### Inbound Webhooks
- None explicitly detected beyond auth and cron endpoints.

---
*Integration audit: 2026-05-01*
