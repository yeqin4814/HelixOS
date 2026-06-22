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

Production deployment gate:
- `npm run lint` MUST exit with code `0` before any production deploy.
- Any non-zero lint exit (including unresolved lint errors) blocks deployment until fixed.
- If an emergency exception is required, it must be explicitly approved and documented in the deploy notes.

### 1.2 Environment Synchronization
Ensure local `.env.production.local` or equivalent is up to date with any new required variables.

---

## 2. Syncing Protocol (Remote Servers)

When deploying to remote hosts (e.g., Blackwell `100.102.193.58`), follow these rules to avoid directory nesting and missing files.

### 2.1 The "Trailing Dot" Rule
To sync the **contents** of a directory without creating a nested copy, always use the trailing dot (`.`) in the source path.

**RECOMMENDED: rsync with --delete**
To ensure stale files don't break the build (e.g. old shim redirects), always use `rsync` with the `--delete` flag. Exclude `data/` to avoid overwriting production data, and **always exclude `.env.production.local`** because it is remote-only (contains the Cloudflare tunnel token and is never committed locally — a sync without this exclude wipes it and blocks the build):
```bash
rsync -avz --delete \
  --exclude 'node_modules' --exclude '.git' --exclude '.next' --exclude '.agent' \
  --exclude 'artifacts' --exclude 'data/' --exclude '.env.production.local' \
  ./ qin@<host>:~/helix-os-prod/
```

**If you already wiped `.env.production.local`** (build fails with `env file ... not found`), recover from the running container before rebuilding:
```bash
ssh qin@<host> 'docker exec helix-os-prod-app-1 env | grep -E "^(NODE_ENV|PORT|NEXT_PUBLIC_DEMO_MODE|BLACKWELL_NATIVE_ENABLED|NODE_OPTIONS|DB_PATH|AUTH_DB_PATH|CLOUDFLARE_TUNNEL_TOKEN)=" | sort > /home/qin/helix-os-prod/.env.production.local && chmod 600 /home/qin/helix-os-prod/.env.production.local'
```

**FALLBACK: scp (Does not remove stale files)**
```bash
scp -r components/features/evidence-center/. qin@<host>:~/helix-os-prod/components/features/evidence-center/
```

### 2.2 The "Nested File" Rule (use `-R`, or just `scp` it)
When syncing **individual files inside subdirectories**, rsync without `-R` **flattens the path** and drops the file at the destination root, leaving the real target stale. Always use `-R` so the source's relative path is preserved verbatim.

```bash
# WRONG — lands at /home/qin/helix-os-prod/route.ts, leaving info/route.ts stale
rsync -av app/api/copilotkit/info/route.ts qin@<host>:/home/qin/helix-os-prod/

# RIGHT — preserves app/api/copilotkit/info/route.ts on the remote
rsync -avR --no-perms --no-owner --no-group app/api/copilotkit/info/route.ts qin@<host>:/home/qin/helix-os-prod/
```

**`-R` gotcha for single top-level files.** `rsync -R <abs-path> dst:/dir/` reconstructs the *entire* absolute path on the remote (e.g. `/home/qin/helix-os-prod/Users/qin.ye/Documents/...`) instead of overwriting `dst:/dir/<file>`. To avoid this, either:
- Use a `./` pivot from inside the repo: `rsync -avR ./docker-compose.blackwell.yml dst:/home/qin/helix-os-prod/`
- **Or just `scp` for single files** — simpler and impossible to mis-pivot:
  ```bash
  scp docker-compose.blackwell.yml qin@<host>:/home/qin/helix-os-prod/docker-compose.blackwell.yml
  ```

**Always verify silent rsync success with a remote grep before kicking off a build.** A silent rsync is not a successful rsync.
```bash
ssh qin@<host> 'grep -n "<unique-string-from-new-code>" /home/qin/helix-os-prod/<expected-path>'
```

### 2.3 Comprehensive Directory Sync
Always sync all primary source directories if any core logic has changed:
- `app/`
- `components/`
- `lib/`
- `packages/` (workspace packages — easy to forget)
- `public/` (if assets changed)
- `tests/` (if tests are part of the build process)

---

## 3. Execution Protocol (Docker)

### 3.0 Runtime Guards (Pre-build Sanity)
The Blackwell build fails one route at a time during `Collecting page data` when any module instantiates an external client (DB, agent runtime, CopilotKit) at **module load**. Before kicking off any build, confirm these stay lazy. See [.claude/repo/build-runtime-guards.md](../.claude/repo/build-runtime-guards.md) for the full list.

```bash
# Must show getter, NOT top-level `new`
grep -n "function getRawDb\|export const db" packages/core/db/src/factory.ts
grep -n "function getRuntime\|export const runtime" app/api/copilotkit/runtime.ts
```

**Rule:** any new `app/api/**/route.ts` or `app/api/**/runtime.ts` that constructs an external client (`new <Client>(...)`, agent registry, vector store) **MUST** wrap the construction in a lazy getter. The TURSO_* / agent URL env vars are injected at `docker compose up` time, NOT at `npm run build` time inside the image.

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

### 3.2 Build Monitoring — Three Gates
A Helix build passes through **three distinct gates**. Do not assume success at any earlier gate means success. Poll with a single comprehensive SSH check rather than chained small queries.

| Gate | Marker in `docker_build.log` | Typical Failure Mode |
|------|------------------------------|----------------------|
| 1. Webpack compile | `✓ Compiled successfully in Ns` | Missing import, syntax error |
| 2. TypeScript check | `Running TypeScript ...` → no `Type error:` | Stale file (often nested-rsync regression) |
| 3. Page data collection | `Generating static pages` → no `Error occurred prerendering` | **Eager module-load throws (Gate 0 guard regressed)** |

One-shot poll command:
```bash
ssh qin@<host> 'cd /home/qin/helix-os-prod && \
  echo "=== PROC ==="; ps -eo pid,etime,command | grep -E "docker compose|next build" | grep -v grep || echo NOPROC; \
  echo "=== ERRORS ==="; grep -nE "Type error|Failed to compile|Error: |failed to" docker_build.log | tail -10; \
  echo "=== TAIL ==="; tail -30 docker_build.log; \
  echo "=== CONTAINER ==="; docker ps --filter name=helix-os-prod --format "{{.Names}} {{.Status}} (created {{.CreatedAt}})"'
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

### 3.4 Public Demo Auth Bypass (Blackwell)
`packages/core/auth/src/route-security.ts` enforces auth on every `/api/*` route unless **either** `NODE_ENV !== "production"` **or** `NEXT_PUBLIC_DEMO_MODE === "true"`. Blackwell ships with `NODE_ENV=production`, so it **must** also set `NEXT_PUBLIC_DEMO_MODE=true` in `docker-compose.blackwell.yml`. Without it every API call to `/api/agents`, `/api/marketplace`, etc. returns `401 Authentication required`, and any silent-failure UI (Fleet Overwatch, Mission Control, etc.) renders empty with no operator signal.

```bash
# Verification
docker exec helix-os-prod-app-1 sh -c 'env | grep -E "DEMO_MODE|NODE_ENV"'
curl -s -o /dev/null -w "%{http_code}\n" https://helixos.clinivisa.com/api/agents   # must be 200
```

This var is also referenced in `lib/env.ts`, `components/auth/session-lock-context.tsx`, and `evidence-center/cohorts/page.tsx`. A code change can be hot-reloaded with `docker compose up -d --no-build app` (env reads `process.env` at request time); a full client-side reflection of the var requires a rebuild.

#### When to `--no-build` vs `--build`

| Change scope | Sufficient command | Why |
|---|---|---|
| Compose env-var only (server reads `process.env` at request time) | `docker compose -f docker-compose.blackwell.yml up -d --no-build app` | Container recreate is enough; image layers are unchanged |
| Any `app/`, `components/`, `lib/`, `packages/`, `next.config.*`, or other source code | `docker compose -f docker-compose.blackwell.yml up -d --build app` | Standalone Next build is baked into the image — source changes only take effect on rebuild |
| Client-only consumers of an env var (anything `NEXT_PUBLIC_*` read in a `"use client"` component) | `up -d --build app` | The value is inlined into the client bundle at build time, not read at runtime |

If in doubt, rebuild. The wasted ~3 min is cheaper than a stale-bundle hunt.

**Known-good base image (2026-06-07):** `helix-os-prod-app` sha256 `449cc7df3e6f...` — Mission Control fleet hardening (`fleetStatus` + retry UI) shipped here. Previous good was `5225a1658c91...`.

### 3.5 App-Level Password Gate (Landing Page Auth)

Helix OS ships an **app-level session lock** — a landing page with a Login button that requires the password `HelixOS2026` before the persona-based workspace is accessible. This is distinct from any HTTP Basic Auth middleware and must **never** be replaced by a proxy-level gate.

#### How it works

| Component | File | Role |
|---|---|---|
| Lock provider | `components/auth/session-lock-context.tsx` | Renders `LandingPage` when `helix_session_unlocked` is absent from storage/cookie |
| Landing page | `components/features/landing/landing-page.tsx` | Shows Login button → opens `LockScreen` overlay |
| Lock screen | `components/auth/lock-screen.tsx` | Password input; accepts `HelixOS2026`; calls `onUnlock()` on success |
| Logout | `packages/core/auth/src/auth-context.tsx` | Clears all `helix_session_unlocked` keys + cookie, then `window.location.href = "/"` |

#### Critical env var: `NEXT_PUBLIC_DEMO_MODE`

`NEXT_PUBLIC_DEMO_MODE=true` **bypasses the lock entirely** — the session is considered pre-unlocked. This is used during development but must be `false` on Blackwell so the landing gate is enforced.

```bash
# Correct state for Blackwell production
NEXT_PUBLIC_DEMO_MODE=false   # .env.production.local on the remote host
```

Verify after every deploy:
```bash
ssh qin@<host> "docker exec helix-os-prod-app-1 sh -c 'env | grep DEMO_MODE'"
# Expected: NEXT_PUBLIC_DEMO_MODE=false
```

#### Invariants — do NOT break these

1. **No `proxy.ts` middleware.** A global Basic Auth `proxy.ts` file was trialled and removed. It conflicts with Next.js SSE routes (Data Council, etc.) and causes `503 Password protection is enabled but no password is configured` when the secret is missing. The app-level gate is the only mechanism.
2. **Logout must navigate to `/`, not reload.** `window.location.reload()` leaves the same page (already unlocked) visible. `window.location.href = "/"` triggers `SessionLockProvider` to re-evaluate storage and show the landing page.
3. **`NEXT_PUBLIC_DEMO_MODE` is a build-time inlined var.** Changing it requires a full `--build` rebuild — a container-only recreate (`--no-build`) is not sufficient.

#### Checklist after any auth-related change

```bash
# 1. Confirm lock is active (no Login button = gate bypassed)
curl -sI https://helixos.clinivisa.com | grep -i "www-authenticate"   # must be empty

# 2. Verify env
ssh qin@<host> "docker exec helix-os-prod-app-1 env | grep DEMO_MODE"
# NEXT_PUBLIC_DEMO_MODE=false

# 3. Health
curl -si https://helixos.clinivisa.com/api/health | head -n 3
# HTTP/2 200
```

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

---

## 8. Post-Deploy Cleanup (Blackwell)

Every `docker compose ... --build` leaves behind a dangling builder image (~400 MB) and grows the build cache. Without periodic cleanup the host accrues **tens of GBs** of dead layers per week. Run cleanup AFTER the new container is verified healthy.

### 8.1 Disk Audit (Read-Only)
```bash
ssh qin@<host> 'docker system df && echo && docker images -f dangling=true --format "table {{.ID}}\t{{.CreatedSince}}\t{{.Size}}" | head -20'
```

### 8.2 Safe Cleanup (Dangling Images + Build Cache)
These commands NEVER touch running containers, named images, or volumes — pure garbage collection. Safe to run unattended.
```bash
# Drop all dangling (<none>) images
ssh qin@<host> 'docker image prune -f'

# Drop unused build cache layers (the biggest reclaimer — often >100 GB)
# Note: `--keep-storage` was renamed to `--reserved-space` in newer Buildx; old flag still works but warns.
ssh qin@<host> 'docker builder prune -f --reserved-space 5GB'
```

### 8.3 Stale Named Images
When the compose service name changes (e.g. `helix-os-prod-prod` → `helix-os-prod-app`), the old named image stays referenced. Delete it explicitly after confirming no container uses it.
```bash
ssh qin@<host> 'docker images | grep helix-os-prod'
# If you see an image whose tag is no longer the current compose service, remove by ID:
ssh qin@<host> 'docker rmi <image-id>'
```

### 8.4 Volume Cleanup (Manual Review Only)
**DO NOT** run `docker volume prune` unattended on Blackwell. Other stacks (OHDSI, Athena, Prefect) share the daemon and their volumes ARE the data. Always list first and target by name:
```bash
ssh qin@<host> 'docker volume ls -f dangling=true'
# Review each name individually before removing
ssh qin@<host> 'docker volume rm <specific-volume-name>'
```

### 8.5 Build Log Rotation
`docker_build.log` is overwritten on every build (good), but archive it before the next build if you need post-mortem evidence:
```bash
ssh qin@<host> 'cd /home/qin/helix-os-prod && cp docker_build.log docker_build_$(date +%Y%m%d_%H%M).log'
```

---

## 9. Rapid-Deployment Checklist (Copy/Paste)

For a routine code-only deploy on top of a known-good Blackwell base:

```bash
# 0. From the source worktree on local machine
cd /Users/qin.ye/Documents/Projects/Helix/HelixOS.worktrees/<branch>

# 1. Verify lazy-init guards still in place (Section 3.0)
grep -n "function getRawDb" packages/core/db/src/factory.ts
grep -n "function getRuntime" app/api/copilotkit/runtime.ts

# 2. Full directory rsync with --delete (Section 2.1) — note .env.production.local exclude
rsync -avz --delete \
  --exclude 'node_modules' --exclude '.git' --exclude '.next' --exclude '.agent' \
  --exclude 'artifacts' --exclude 'data/' --exclude '.env.production.local' \
  ./ qin@192.168.1.201:/home/qin/helix-os-prod/

# 3. Verify a known-new string landed on the remote (Section 2.2)
ssh qin@192.168.1.201 'grep -n "<unique-string-from-your-change>" /home/qin/helix-os-prod/<expected-path>'

# 4. Kick off background build (Section 3.1)
ssh qin@192.168.1.201 'cd /home/qin/helix-os-prod && nohup docker compose -f docker-compose.blackwell.yml up -d --build > docker_build.log 2>&1 &'

# 5. Poll three gates (Section 3.2) until you see "Container helix-os-prod-app-1  Started"

# 6. Verify (Section 4) — curl https://helixos.clinivisa.com and grep tail of container logs
ssh qin@192.168.1.201 'curl -sI http://localhost:8085 && docker logs --tail 50 helix-os-prod-app-1'

# 7. Cleanup (Section 8) — only after Step 6 is green
ssh qin@192.168.1.201 'docker image prune -f && docker builder prune -f --reserved-space 5GB'
```
