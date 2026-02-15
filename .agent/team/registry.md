# Helix OS AI Agent Team Registry

This registry defines the specialized AI agents collaborating on the Helix OS project. Each agent is governed by a specific handbook, and the entire team follows the [Collaboration Protocol](./protocol.md). The central hub for this project is [github.com/yeqin4814/HelixOS](https://github.com/yeqin4814/HelixOS).

## Team Roster

| Role | Agent Name | Agent ID | Focus Area | Handbook |
| :--- | :--- | :--- | :--- | :--- |
| **Orchestrator** | **Ollie** | `helix-ollie` | Strategy & Routing | [handbook-ollie.md](./handbook-ollie.md) |
| **UX Designer** | **Uno** | `helix-uno` | Design System & CX | [handbook-uno.md](./handbook-uno.md) |
| **TDD Engineer** | **Todd** | `helix-todd` | Quality & Logic | [handbook-todd.md](./handbook-todd.md) |
| **Deployment Specialist** | **David** | `helix-david` | Infra & Operations | [handbook-david.md](./handbook-david.md) |
| **Researcher** | **Rob** | `helix-rob` | Domain Intelligence | [handbook-rob.md](./handbook-rob.md) |
| **Marketing Strategist** | **Mark** | `helix-mark` | Positioning & Growth | [handbook-mark.md](./handbook-mark.md) |

---

## Collaboration Protocol
- **Subagent Invocations**: Use the `browser_subagent` for UI/Research and `run_command` for execution.
- **Context Sharing**: Always share relevant `docs/architecture` paths during handovers.
- **Verification**: All implementation work must be verified by the **TDD Engineer** before completion.
