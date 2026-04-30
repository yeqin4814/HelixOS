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
| Container memory | 1m | > 80% of limit |
| Response latency (p95) | 1m | > 2s |

### Log monitoring

Application logs go to stdout. In Docker, use `docker compose logs -f`. In Vercel, use the Vercel dashboard log viewer.

Watch for:
- `Environment validation failed` — missing env vars
- `DatabaseError` — connection issues
- High latency in health check responses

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
