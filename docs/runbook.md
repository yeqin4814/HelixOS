# Operations Runbook — Helix OS

## Health Checks

The app exposes a health endpoint at `GET /api/health`.

### Shallow check (default)

```
GET /api/health
```

Returns database connectivity status only. Use for load-balancer liveness probes.
- **Blackwell**: `http://100.102.193.58:8085/api/health`
- **Vercel**: `https://helix-os.vercel.app/api/health`

### Deep check

```
GET /api/health?deep=true
```

Checks all subsystems (cached for 30s):

| Subsystem | What it checks |
|---|---|
| `database` | Runs `SELECT 1` against SQLite/Turso |
| `llm` | Verifies `OPENAI_API_KEY` or local Ollama connectivity |
| `pubmed` | HEAD request to NCBI eutils (5s timeout) |

Response status values: `healthy`, `degraded`, `unhealthy`.

- **unhealthy**: database check failed — app cannot serve requests.
- **degraded**: database ok but another subsystem failed.
- **healthy**: all checked subsystems ok or unconfigured.

### SLO check

```
GET /api/health?slo=true
```

Runs the deep subsystem checks and adds a `slo` summary to the response so operators can see whether the current release baseline is within the configured latency budget.

Example response fields:

- `slo.status`: `healthy`, `breached`, or `unavailable`
- `slo.targetLatencyMs`: active latency budget for this check (default `2000`)
- `slo.worstLatencyMs`: slowest subsystem latency observed in the current sample
- `slo.failingChecks`: subsystem names currently above the latency budget

Use this for release-readiness checks and on-call triage when the platform is degraded but not fully unhealthy.

## Common Issues

### App won't start — "Environment validation failed"

**Cause**: Missing required env vars. The error message lists which vars failed.

**Fix**: Ensure `BETTER_AUTH_SECRET` is set. In production, also set `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`.

### Health returns "unhealthy"

**Cause**: Database connection failed.

**Fix**:
1. Check `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` are correct.
2. Verify the Turso database is reachable: `turso db show <name>`.
3. Check network/firewall rules.

### Health returns "degraded"

**Cause**: A non-critical subsystem (LLM or PubMed) is down.

**Fix**:
1. Check `OPENAI_API_KEY` if LLM is failing (Vercel).
2. **Blackwell Native**: If LLM fails on Blackwell, ensure the local Ollama service is running on the host (`curl http://localhost:11434/api/tags`).
3. PubMed outages are external — monitor [NCBI status](https://www.ncbi.nlm.nih.gov/Status/status.cgi).

### Database migration failures

**Fix**: Ensure the database is accessible and re-run `pnpm db:migrate`. Check for schema conflicts.

## Recovery Procedures

### Rolling back a deployment

**Vercel**: Use the Vercel dashboard to redeploy a previous deployment.

**Docker**: Tag images before deploying. Roll back with `docker compose up -d` using the previous image tag.

### Database recovery

1. Turso provides automatic replication. Check `turso db show <name>` for replica status.
2. Restore from backup (see Backup section).
3. Re-run migrations if schema is out of date.

### Full restart

```bash
# Docker
docker compose down && docker compose up -d

# Self-hosted
pm2 restart helix-os   # or systemctl restart helix-os
```

## Monitoring

### Recommended checks

| Check | Interval | Alert if |
|---|---|---|
| `GET /api/health` | 30s | status != `healthy` for 2 consecutive checks |
| `GET /api/health?deep=true` | 5m | status == `unhealthy` |
| `GET /api/health?slo=true` | 5m | `slo.status != healthy` |
| Container memory | 1m | > 80% of limit |
| Response latency (p95) | 1m | > 2s |

### Log monitoring

Application logs go to stdout. In Docker, use `docker compose logs -f`. In Vercel, use the Vercel dashboard log viewer.

Watch for:
- `Environment validation failed` — missing env vars
- `DatabaseError` — connection issues
- High latency in health check responses
- Repeated `slo.failingChecks` entries for the same subsystem

## CopilotKit Runtime

The app exposes an authenticated CopilotKit runtime at `POST /api/copilotkit` and a discovery endpoint at `GET /api/copilotkit/info`.

### Runtime environment variables

Set these only for agents you actually want the runtime to route to:

- `SIGNAL_FEED_AGENT_URL`
- `SAFETY_AGENT_URL`
- `JARVIS_AGENT_URL`
- `PROTOCOL_ENGINE_AGENT_URL`

If none are set and `NODE_ENV !== production`, the runtime exposes a local fallback agent so the frontend can exercise CopilotKit plumbing without a live backend.

### CopilotKit smoke check

1. Authenticate in the app.
2. `GET /api/copilotkit/info` and confirm the runtime returns agent metadata instead of an auth failure.
3. If agent URLs are configured, confirm the expected agent IDs appear.
4. If no agent URLs are configured in local development, confirm the fallback `default` or `safety-agent` entry appears.

### Common issues

- `401` or `403` from `/api/copilotkit` or `/api/copilotkit/info`: session auth is missing or invalid.
- Runtime returns only fallback agents: the expected `*_AGENT_URL` variables are not set.
- Frontend agent panel loads but never streams: verify the configured backend emits AG-UI-compatible SSE events.

## Safety Smoke Checks

Use these checks after Safety workspace changes or before pilot demos.

### Route smoke check

1. Open `/safety` as a PV-capable persona.
2. Confirm the default tab is `Discovery` unless the URL or stored case state deep-links into another stage.
3. Run a watchlist scan and confirm `Add to review table` opens the modern `Review & Validate` workspace with the staged `Scan intake` surface instead of reviving an older selected case.
4. Select a signal, switch to `Discovery`, then `Reports`, and confirm the locked context bar retains the active signal until `Release signal` is used.

### API smoke checks

- `GET /api/safety/signals` returns the current signal queue for an authenticated user.
- `GET /api/safety/config` returns monitored products, events, and rules.
- `GET /api/safety/diagnostics` returns operator-readable diagnostics for `pv_admin` and `pv_reviewer` personas.

### Regression command

```bash
npm run test -- tests/safety --run
```

Expected result: all Safety tests pass. Current baseline is `148/148`.

## Research Notebook Smoke Checks

Use these checks after notebook discovery, screening, or synthesis changes.

### Route smoke check

1. Open `/notebook` as a scientist persona.
2. Confirm the notebook shell loads and the `Discover`, `Review`, and `Synthesize` tabs are available.
3. Confirm the active notebook is auto-selected when notebooks exist.

### Discovery smoke check

1. Run a search from `Discover`.
2. Confirm results can aggregate from PubMed, ClinicalTrials.gov, Cochrane, and Semantic Scholar.
3. Confirm the query returns notebook-ready findings instead of a route error.

### Review screening smoke check

1. Switch to `Review` with an active notebook.
2. Confirm the screening surface renders above the evidence grid or graph view.
3. Change one screening decision and confirm the count footer updates.

### Regression command

```bash
npx vitest run tests/research-notebook-verification.test.ts tests/unit/components/research-notebook/review-tab-screening.test.tsx tests/unit/components/research-notebook/screening-surface-persistence.test.tsx tests/unit/integration/research-screening-flow.test.ts
```

## Backup

### Turso databases

Turso handles replication automatically. For manual backups:

```bash
# Export database dump
turso db shell <db-name> .dump > backup-$(date +%Y%m%d).sql
```

### Local SQLite

```bash
# Copy the database file
cp data/local.db backups/local-$(date +%Y%m%d).db
```

### Backup schedule recommendation

| Environment | Method | Frequency |
|---|---|---|
| Production (Turso) | `turso db shell .dump` | Daily |
| Production (Blackwell) | Local `helix.db` copy | Daily |
| Staging | SQLite file copy | Weekly |
| Development | Git (schema only) | On change |
