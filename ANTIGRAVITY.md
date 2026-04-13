# Helix OS Development Guide

## Agentic Workflows (Archon)
This project uses **Archon** for deterministic, repeatable AI coding loops.

### Global Mission Command (`a`)
Archon is now available globally across all your projects. Use the `a` command (Antigravity Archon) from any repository:
- **Build**: `a piv "New feature description"`
- **Fix**: `a fix #42`
- **Review**: `a review #123`
- **Dashboad**: `a serve` (Access UI at http://localhost:3090)

The legacy `./helix` wrapper is still available for backward compatibility but redirected to the global `a` engine.

### Verification Loop (`./ralph.sh`)
- Run `./ralph.sh` to execute the full autonomous verification loop (Typecheck + Playwright + Telemetry).

### Tech Stack
- **Core**: Next.js 14 (App Router), Tailwind CSS v4, Better-Auth.
- **Inference (Archon)**: **Gemini 1.5 Pro** (via Codex Provider).
- **Inference (Local)**: Clinivisa / Ollama - `gemma-4`, `qwen3.5-opus:27b`.
- **Telemetry**: Langfuse.

> [!IMPORTANT]
> This project is powered by **Antigravity**. All agentic workflows are optimized for **Gemini** architectures. Avoid using Anthropic/Claude-specific patterns unless explicitly required for external compatibility.

## Coding Standards
- **SOLID**: All infrastructure must follow SOLID principles.
- **Agents**: Platform agents (Quality, Policy, etc.) must use specialized sub-agents.
- **UI**: High-contrast "Modern Data Command" aesthetic using the design tokens in `design-system/`.
- **Verification**: New features REQUIRE a verification test in `tests/`.

## Architecture Reference
- Read `docs/PRD.md` for the 6 Platform Agent definitions.
- Read `docs/SOLUTION_BRIEF.md` for system architecture.
