# Deployment Guide — Helix OS

## Prerequisites

- Node.js 20+
- pnpm 9+
- SQLite 3 (local development) or a Turso database (production)
- Git

## Environment Variables

All env vars are validated at startup via Zod (`lib/env.ts`). The app will refuse to boot if required vars are missing.

| Variable | Required | Description |
|---|---|---|
| `BETTER_AUTH_SECRET` | Always | Secret key for authentication signing |
| `TURSO_DATABASE_URL` | Production | libSQL / Turso database URL |
| `TURSO_AUTH_TOKEN` | Production | Auth token for Turso |
| `OPENAI_API_KEY` | Optional | OpenAI API key for LLM features |
| `NEXUS_BASE_URL` | Optional | Base URL for the Nexus service |
| `DOCLING_API_URL` | Optional | URL for the Docling document processing API |

In development, `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` are optional — the app falls back to local SQLite.

## Local Setup

```bash
# 1. Clone and install
git clone <repo-url> && cd unified-cdo-os
pnpm install

# 2. Create .env.local
cp .env.example .env.local   # then fill in BETTER_AUTH_SECRET at minimum

# 3. Run migrations
pnpm db:migrate

# 4. Start dev server
pnpm dev
```

The dev server runs at `http://localhost:3000`. The health endpoint is available at `/api/health`.

## Production Deployment

### Vercel (recommended)

1. Connect the repository in the Vercel dashboard.
2. Set the required environment variables (`BETTER_AUTH_SECRET`, `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`).
3. Deploy — Vercel auto-detects Next.js.

### Self-hosted

```bash
pnpm build
pnpm start          # listens on PORT (default 3000)
```

Set `NODE_ENV=production` and provide all production-required env vars.

## Docker

A `Dockerfile` and `docker-compose.yml` are provided (see Issue 53).

```bash
# Build and run
docker compose up --build

# Or standalone
docker build -t helix-os .
docker run -p 3000:3000 --env-file .env.production helix-os
```

## Turso

Turso is the production database (libSQL over HTTP).

1. Create a database at [turso.tech](https://turso.tech).
2. Set `TURSO_DATABASE_URL` to the database URL (e.g., `libsql://db-name-org.turso.io`).
3. Set `TURSO_AUTH_TOKEN` to the auth token from `turso db tokens create`.
4. Run migrations: `pnpm db:migrate`.

## Modular Deployment (Per-Customer Builds)

Helix OS supports building per-customer Docker images containing only the licensed modules. See [Customer Onboarding Guide](./customer-onboarding.md) for full details.

### Quick Overview

1. **Scaffold a customer**: `./scripts/onboard-customer.sh "Customer Name" enterprise aws`
2. **Configure modules** in `customers/<id>/helix.manifest.json`
3. **Build**: `npx @helix/customer-builder build --manifest customers/<id>/helix.manifest.json --output dist/<id>`
4. **Deploy**: Use the generated Terraform templates in `customers/<id>/infra/`

### CI/CD Workflows

- **Package publishing** (`.github/workflows/publish-packages.yml`): Publishes `@helix/*` packages to GitHub Packages on changesets
- **Customer builds** (`.github/workflows/build-customer.yml`): Builds per-customer Docker images on manifest changes

### Architecture

See [Modular Deployment Design](./modular-deployment-design.md) and [Creating Domain Packages](./creating-domain-packages.md) for the full architecture.

## CI/CD

GitHub Actions CI is configured at `.github/workflows/ci.yml`. It runs linting, type-checking, and tests on every push and PR.
