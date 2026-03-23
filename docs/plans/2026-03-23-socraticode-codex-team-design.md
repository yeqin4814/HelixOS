# Design: SocratiCode Team-Wide Codex Deployment

## Context
We want a reusable SocratiCode rollout for the team, with Codex as the day-one client. The team has a home server at `100.102.193.58` that can host shared infrastructure, but developers primarily work from local laptop checkouts.

The key product constraint is that SocratiCode indexes a live codebase, respects local ignore files, tracks project paths, and runs a file watcher. That implies the indexing process needs direct filesystem access to the checked-out repository. A central server cannot index unsynced laptop files by itself.

## Evaluated Options

### 1. Local MCP + Shared Server Backends
- Each developer runs SocratiCode locally from Codex.
- Local SocratiCode indexes the local repo checkout and runs the watcher there.
- Shared infrastructure on `100.102.193.58` provides Ollama and Qdrant.
- Result: best fit with upstream behavior and lowest operational risk.

### 2. Central MCP + Mirrored Repositories
- Repos are mirrored or mounted to `100.102.193.58`.
- A central SocratiCode process indexes those mirrored copies.
- Result: possible, but operationally brittle because freshness depends on sync quality.

### 3. Fully Local Installs
- Each laptop runs SocratiCode, Ollama, and Qdrant locally.
- Result: simple isolation, but poor resource efficiency and no shared backend management.

## Chosen Architecture
We will use **local SocratiCode MCP on each Codex machine with shared server-side backends**.

### Laptop Responsibilities
- Add a `socraticode` MCP entry to `~/.codex/config.toml`.
- Run SocratiCode locally via `npx -y socraticode`.
- Index and watch local repository checkouts.

### Server Responsibilities
- Reuse the existing Ollama service already listening on port `11434`.
- Deploy Qdrant on `100.102.193.58` for shared vector storage.
- Restrict Qdrant access to trusted network paths only.

## Why This Works
- It matches the documented SocratiCode operating model.
- It avoids remote filesystem hacks.
- It uses the home server where centralization creates real value: embeddings and vector storage.
- It keeps first adoption limited to Codex, which already uses a home-level config file pattern.

## Server Validation
The home server appears suitable for this role:
- Host: `spark-15486`
- OS: Ubuntu Linux `aarch64`
- Docker: available
- Docker Compose: available
- RAM: `121 GiB`
- Disk: `3.2 TiB` free on root volume
- GPU: NVIDIA device available
- Existing Ollama: active on `127.0.0.1:11434` / `*:11434`

No existing Qdrant listener was observed on default ports `6333` or `6334`.

## Deployment Shape
1. Stand up Qdrant on `100.102.193.58`.
2. Confirm or pull the embedding model SocratiCode expects into the existing Ollama service.
3. Add a shared Codex MCP config pattern that runs SocratiCode locally and points it to remote Ollama and remote Qdrant.
4. Pilot with one laptop and one repo.
5. Expand to the broader team after validation.

## Security and Operations Notes
- Qdrant should not be exposed broadly to the public internet.
- Team rollout should prefer Tailscale, VPN, or LAN scoping for access.
- Shared vector storage means indexed project artifacts are stored on the server, so the team should treat Qdrant data as sensitive.
- Cross-user and cross-project isolation should be validated during pilot rollout.

## Licensing Note
SocratiCode is published under AGPL-3.0 with a separate commercial license file in the upstream repository. Internal adoption should include a quick legal/license review before broad rollout.

## Success Criteria
- Codex on a developer laptop can start SocratiCode locally.
- SocratiCode can index a local repo while using remote server backends.
- Searches and status checks succeed after indexing.
- The watcher continues to track local file changes.
- The setup can be reproduced for another team member using the same documented config pattern.
