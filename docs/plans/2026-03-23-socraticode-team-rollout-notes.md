# SocratiCode Team Rollout Notes

## Purpose
This runbook standardizes a Codex-first SocratiCode installation for the team.

## Architecture
- SocratiCode runs locally on each developer machine via `npx -y socraticode`.
- Each local SocratiCode process indexes the developer's local repository checkout.
- Shared services live on `100.102.193.58`:
  - Ollama: `http://100.102.193.58:11434`
  - Qdrant: `http://100.102.193.58:6333`

## Shared Backend Status
- Qdrant is deployed in Docker on `100.102.193.58`
- Ollama is already active on the server
- Embedding model installed: `nomic-embed-text:latest`

## Codex Config Snippet
Add this to `~/.codex/config.toml`:

```toml
[mcp_servers.socraticode]
command = "npx"
args = ["-y", "socraticode"]

[mcp_servers.socraticode.env]
QDRANT_MODE = "external"
QDRANT_URL = "http://100.102.193.58:6333"
EMBEDDING_PROVIDER = "ollama"
OLLAMA_MODE = "external"
OLLAMA_URL = "http://100.102.193.58:11434"
EMBEDDING_MODEL = "nomic-embed-text"
EMBEDDING_DIMENSIONS = "768"
```

## Prerequisites
- Node.js 18+
- npm / npx available locally
- Network access to `100.102.193.58`
- Codex installed locally

## First-Time Validation
1. Restart Codex after adding the config block.
2. Open a Codex session inside the target repository.
3. Ask Codex to index the codebase.
4. Ask for codebase index status.
5. Run a semantic query against a known project area.

## Suggested Pilot Prompts
- `Index this codebase.`
- `What is the codebase index status?`
- `Search for marketplace product service logic and summarize the main entry points.`
- `Show me the dependency path around lib/services/marketplace/product-service.ts.`

## Troubleshooting
- If SocratiCode cannot reach Qdrant, verify:
  - `curl http://100.102.193.58:6333/healthz`
- If SocratiCode cannot reach Ollama, verify:
  - `curl http://100.102.193.58:11434/api/tags`
- If Codex does not show the MCP server, restart Codex after editing `~/.codex/config.toml`.
- If indexing quality looks wrong after changing embedding settings, remove and re-index the project.

## Operational Notes
- Treat shared Qdrant data as sensitive project metadata.
- Prefer Tailscale, VPN, or other trusted-network access rather than broad public exposure.
- If the team later needs stronger tenant isolation, evaluate per-user collections or separate Qdrant instances.

## License Note
SocratiCode is AGPL-3.0-only upstream. Review internal legal and distribution implications before broader rollout.
