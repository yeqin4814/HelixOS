# SocratiCode Codex Team Install Implementation Plan

> **For agent execution:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Deploy a reusable SocratiCode setup for Codex where each laptop indexes local repos while shared backends run on `100.102.193.58`.

**Architecture:** SocratiCode runs locally on each Codex machine via `npx`, because indexing and watching need direct access to the local checkout. The home server hosts shared backend services: reuse the existing Ollama service and deploy a new Qdrant instance. Team rollout is driven by a standard Codex MCP config pattern plus a short validation workflow.

**Tech Stack:** Codex, MCP, SocratiCode, Node.js/npm, Docker Compose, Qdrant, Ollama, Ubuntu ARM64, SSH.

---

### Task 1: Capture Current Codex and Server Baseline

**Files:**
- Reference: `/Users/nan/.codex/config.toml`
- Reference: `/Users/nan/Documents/Projects/unified-cdo-os/docs/plans/2026-03-23-socraticode-codex-team-design.md`

**Step 1: Verify the local Codex config location**

Run: `printf 'CODEX_HOME=%s\n' "${CODEX_HOME:-$HOME/.codex}" && test -f "${CODEX_HOME:-$HOME/.codex}/config.toml"`
Expected: output shows the Codex home path and exits successfully.

**Step 2: Verify server Docker and Ollama availability**

Run: `ssh qin@100.102.193.58 'docker --version && docker compose version && systemctl is-active ollama'`
Expected: Docker and Compose version output, plus `active` for Ollama.

**Step 3: Verify Qdrant default ports are free**

Run: `ssh qin@100.102.193.58 'ss -tulpen | grep -E ":(6333|6334)\\b" || true'`
Expected: no existing Qdrant listener.

**Step 4: Commit planning artifacts**

```bash
git add docs/plans/2026-03-23-socraticode-codex-team-design.md docs/plans/2026-03-23-socraticode-codex-team-install.md
git commit -m "docs: add socraticode codex deployment plan"
```

---

### Task 2: Provision Qdrant on the Home Server

**Files:**
- Create: `/home/qin/socraticode/docker-compose.yml`
- Create: `/home/qin/socraticode/.env`

**Step 1: Write a minimal Compose file for Qdrant**

Create `/home/qin/socraticode/docker-compose.yml`:

```yaml
services:
  qdrant:
    image: qdrant/qdrant:latest
    container_name: socraticode-qdrant
    restart: unless-stopped
    ports:
      - "6333:6333"
      - "6334:6334"
    volumes:
      - ./qdrant_storage:/qdrant/storage
```

**Step 2: Start Qdrant**

Run: `ssh qin@100.102.193.58 'cd /home/qin/socraticode && docker compose up -d'`
Expected: `socraticode-qdrant` starts successfully.

**Step 3: Verify Qdrant health**

Run: `ssh qin@100.102.193.58 'curl -fsS http://127.0.0.1:6333/healthz'`
Expected: success response from Qdrant.

**Step 4: Commit any infra docs updates if created in the repo**

```bash
git add <repo-doc-paths-if-any>
git commit -m "docs: document shared qdrant deployment"
```

---

### Task 3: Prepare the Shared Ollama Embedding Backend

**Files:**
- Reference: `/Users/nan/.codex/config.toml`

**Step 1: Inspect installed Ollama models**

Run: `ssh qin@100.102.193.58 'curl -s http://127.0.0.1:11434/api/tags'`
Expected: JSON list of installed models.

**Step 2: Pull the required embedding model if missing**

Run: `ssh qin@100.102.193.58 'ollama pull <embedding-model-name>'`
Expected: successful model pull.

**Step 3: Verify embedding endpoint availability**

Run: `ssh qin@100.102.193.58 'curl -s http://127.0.0.1:11434/api/tags | grep -F "<embedding-model-name>"'`
Expected: the embedding model is present.

**Step 4: Record the chosen model in rollout notes**

Add the exact model name to the team install notes or config snippet before rollout.

---

### Task 4: Add SocratiCode to Local Codex Config

**Files:**
- Modify: `/Users/nan/.codex/config.toml`

**Step 1: Back up the current Codex config**

Run: `cp /Users/nan/.codex/config.toml /Users/nan/.codex/config.toml.bak.$(date +%Y%m%d-%H%M%S)`
Expected: backup file created.

**Step 2: Add a local MCP server entry**

Add a block similar to:

```toml
[mcp_servers.socraticode]
command = "npx"
args = ["-y", "socraticode"]

[mcp_servers.socraticode.env]
OLLAMA_MODE = "remote"
OLLAMA_URL = "http://100.102.193.58:11434"
QDRANT_MODE = "remote"
QDRANT_URL = "http://100.102.193.58:6333"
```

**Step 3: Restart Codex**

Run: restart the Codex app or open a fresh Codex session.
Expected: SocratiCode MCP appears as an available server.

**Step 4: Commit repo docs only if rollout instructions were added here**

```bash
git add <repo-doc-paths-if-any>
git commit -m "docs: add codex socraticode config example"
```

---

### Task 5: Pilot the Setup on One Local Repository

**Files:**
- Reference: `/Users/nan/Documents/Projects/unified-cdo-os/package.json`

**Step 1: Start a fresh Codex session in the target repo**

Run: open Codex in `/Users/nan/Documents/Projects/unified-cdo-os`
Expected: SocratiCode server is available to the session.

**Step 2: Trigger initial indexing**

Run in Codex prompt: `Index this codebase`
Expected: SocratiCode starts background indexing.

**Step 3: Check indexing status**

Run in Codex prompt: `What is the codebase index status?`
Expected: progress or completion status is returned.

**Step 4: Validate retrieval quality**

Run in Codex prompt: `Search for marketplace product service logic and summarize the main entry points.`
Expected: relevant search results referencing project files.

**Step 5: Validate watcher behavior**

Modify a small local file, then ask: `What changed in the indexed codebase recently?`
Expected: SocratiCode reflects incremental updates after watcher catch-up.

---

### Task 6: Document and Package the Team Rollout

**Files:**
- Create: `/Users/nan/Documents/Projects/unified-cdo-os/docs/plans/2026-03-23-socraticode-team-rollout-notes.md`

**Step 1: Write a short team runbook**

Include:
- prerequisites
- Codex config snippet
- server endpoints
- how to trigger initial indexing
- how to verify watcher/status
- troubleshooting steps

**Step 2: Add a sanitized install script or snippet if useful**

Include only non-secret defaults and placeholders for any sensitive values.

**Step 3: Verify the runbook is actionable**

Read through it from a new-user perspective and confirm it is enough to onboard another team member.

**Step 4: Commit rollout docs**

```bash
git add docs/plans/2026-03-23-socraticode-team-rollout-notes.md
git commit -m "docs: add socraticode team rollout notes"
```

---

### Task 7: Expand from Pilot to Team Adoption

**Files:**
- Reference: `/Users/nan/Documents/Projects/unified-cdo-os/docs/plans/2026-03-23-socraticode-team-rollout-notes.md`

**Step 1: Onboard one additional teammate**

Follow the documented runbook on a second Codex machine.

**Step 2: Compare results across two repos**

Verify indexing, search quality, and watcher behavior are reproducible.

**Step 3: Review license and data-handling posture**

Confirm AGPL and shared-storage implications are acceptable for team-wide use.

**Step 4: Finalize standard operating instructions**

Publish the validated install snippet and support notes to the team.
