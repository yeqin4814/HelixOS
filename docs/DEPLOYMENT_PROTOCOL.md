# Deployment Protocol — Helix OS

This protocol defines the mandatory steps for deploying Helix OS to staging or production environments (e.g., Blackwell, Vercel) to ensure consistency, minimize downtime, and prevent "partial update" states.

## 1. Pre-Deployment (Local)

Before initiating a deployment, the following checks MUST be performed locally:

### 1.1 Type Safety & Linting
Ensure the project is in a clean build state.
```bash
# Run type checking
npm run build:type-check # or tsc --noEmit

# Run linting
npm run lint
```

### 1.2 Environment Synchronization
Ensure local `.env.production.local` or equivalent is up to date with any new required variables.

---

## 2. Syncing Protocol (Remote Servers)

When deploying to remote hosts (e.g., Blackwell `100.102.193.58`), follow these rules to avoid directory nesting and missing files.

### 2.1 The "Trailing Dot" Rule
To sync the **contents** of a directory without creating a nested copy, always use the trailing dot (`.`) in the source path.

**RECOMMENDED: rsync with --delete**
To ensure stale files don't break the build (e.g. old shim redirects), always use `rsync` with the `--delete` flag. Exclude `data/` to avoid overwriting production data, but explicitly sync DB files if needed:
```bash
rsync -avz --delete --exclude 'node_modules' --exclude '.git' --exclude '.next' --exclude '.agent' --exclude 'artifacts' --exclude 'data/' ./ qin@<host>:~/helix-os-prod/
```

**FALLBACK: scp (Does not remove stale files)**
```bash
scp -r components/features/evidence-center/. qin@<host>:~/helix-os-prod/components/features/evidence-center/
```

### 2.2 Comprehensive Directory Sync
Always sync all primary source directories if any core logic has changed:
- `app/`
- `components/`
- `lib/`
- `public/` (if assets changed)
- `tests/` (if tests are part of the build process)

---

## 3. Execution Protocol (Docker)

### 3.1 Background Builds
Always run remote Docker builds in the background with redirected output to a persistent log file.

**For Blackwell (Native Performance Optimization - Port 8085):**
```bash
nohup docker compose -f docker-compose.blackwell.yml up -d --build > docker_build.log 2>&1 &
```

**For Standard Environments:**
```bash
nohup docker compose -f docker-compose.prod.yml up -d --build > docker_build.log 2>&1 &
```

### 3.2 Build Monitoring
Do not assume a build is successful just because the command was sent. Monitor the log:
```bash
cat docker_build.log | grep -E "ERROR|failed|Compiled successfully"
```

### 3.3 Cloudflare Tunnel Invariant
For Blackwell-hosted public routes such as `helixos.clinivisa.com`, `cloudflared-clinivisa` must run in env-driven token mode via `TUNNEL_TOKEN=${CLOUDFLARE_TUNNEL_TOKEN}`.

Do not redeploy the tunnel with `credentials-file` auth from `/home/qin/.cloudflared/*.json` or by mutating `/home/qin/.cloudflared/config.yml` as the source of truth. That legacy path drifted to a stale tunnel secret and produced public `530` responses even while the Helix origin at `http://localhost:8085` remained healthy.

Use these checks after any Blackwell deploy:
```bash
docker inspect cloudflared-clinivisa --format '{{json .Config.Cmd}}'
curl -I http://localhost:8085
curl -I https://helixos.clinivisa.com
```

If the tunnel command is not token-backed, repair the live compose file before investigating the app container. Treat local `config.yml` edits as audit-only unless the tunnel has been explicitly moved back to config-managed mode.

On Blackwell, keep the canonical token in `/home/qin/aeis-deploy/.env` and sync `/home/qin/.env` before running `docker compose` from `/home/qin`. Do not commit or hard-code the raw tunnel token in compose YAML.

---

## 4. Verification Protocol (Post-Deployment)

### 4.1 Container Uptime
Verify that the container is actually up and was recreated recently.
```bash
docker ps | grep helix
```

### 4.2 Content Verification (The "Grep Audit")
To confirm the build actually contains the new code, grep the remote source files for key unique strings from the latest changes.

```bash
# Example: Check if the new WorkbenchHeader is in the page layout
grep "WorkbenchHeader" ~/helix-os-prod/app/evidence-center/page.tsx
```

### 4.3 Log Audit
Check the running container logs for database connection errors or environment validation failures.
```bash
docker logs --tail 100 <container_id>
```

---

If the deployment involves changes to the EASL (Evidence Asset Specification Language) or metadata foundations:
1. **Blackwell (Local Sync)**: Sync the local `helix.db` to the remote host.
   ```bash
   scp helix.db qin@100.102.193.58:~/helix-os-prod/data/helix.db
   ```
2. **Vercel (Remote Turso)**: Ensure `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` are correctly set. Run migration scripts: `npm run db:sync`.
3. **CRITICAL:** In Blackwell environment, Turso variables should be commented out in `.env.local` to force local SQLite usage.

---

## 6. Visual Verification with Pinchtab (MANDATORY)

Post-deployment, all critical paths MUST be verified using Pinchtab to ensure no visual or connectivity regressions.

### 6.1 Setup & Navigation
Ensure the dev server or remote environment is reachable.
```bash
# Verify local
npx -y pinchtab@0.10.0 nav "http://localhost:3000/easl-center"

# Verify remote
npx -y pinchtab@0.10.0 nav "https://helix-os.vercel.app/easl-center"
```

### 6.2 Session Unlocking (Demo Mode)
If verifying a protected route in demo mode:
```bash
npx -y pinchtab@0.10.0 eval "localStorage.setItem('helix_session_unlocked', 'true'); localStorage.setItem('helix_demo_role', 'operations_lead');"
npx -y pinchtab@0.10.0 reload
```

### 6.3 State Verification
Check for error messages or empty states.
```bash
# Take screenshot for audit
npx -y pinchtab@0.10.0 screenshot -o tests/verification_$(date +%Y%m%d).png

# Check for connectivity errors in text
npx -y pinchtab@0.10.0 text | grep "Infrastructure Connectivity Error"
```

---

## 7. Rollback Procedure

If verification fails or "degraded" state is detected in `/api/health`:
1. Check `docker_build.log` or Vercel function logs for the exact failure point.
2. If the build failed, the previous container is likely still running. DO NOT restart it until the source files are fixed.
3. If the new container is broken, revert source files and rebuild.
