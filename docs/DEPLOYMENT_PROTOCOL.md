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

**CORRECT:**
```bash
scp -r components/features/evidence-center/. qin@<host>:~/helix-os-prod/components/features/evidence-center/
```

**INCORRECT (May create nested dir):**
```bash
scp -r components/features/evidence-center/ qin@<host>:~/helix-os-prod/components/features/evidence-center/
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

```bash
nohup docker compose -f docker-compose.prod.yml up -d --build > docker_build.log 2>&1 &
```

### 3.2 Build Monitoring
Do not assume a build is successful just because the command was sent. Monitor the log:
```bash
cat docker_build.log | grep -E "ERROR|failed|Compiled successfully"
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

## 5. Metadata Synchronization (Optional)

If the deployment involves changes to the EASL (Evidence Asset Specification Language) or Jarvis metadata foundations:
1. Ensure the Turso/SQLite database is updated.
2. Run any necessary migration scripts (e.g., `pnpm db:sync`).

---

## 6. Rollback Procedure

If verification fails or "degraded" state is detected in `/api/health`:
1. Check `docker_build.log` for the exact failure point.
2. If the build failed, the previous container is likely still running. DO NOT restart it until the source files are fixed.
3. If the new container is broken, revert source files and rebuild.
