---
poll_interval_ms: 30000
max_concurrent_agents: 5
active_states: ["Todo", "In Progress"]
terminal_states: ["Done", "Canceled"]
tracker:
  kind: linear
coding_agent:
  executable: npx
  args: ["antigravity", "run"]
---

# Symphony Task

You are an autonomous coding agent. Your goal is to implement the following issue:

## Issue: {{issue.identifier}} - {{issue.title}}
{{issue.description}}

## Instructions
1. Analyze the issue and the codebase.
2. Implement the requested changes.
3. Verify your changes with tests.
4. Provide a walkthrough of your work.

## Discovery Mode
If the issue is labeled with `discovery`, perform a comprehensive audit of the linked modules and propose functional implementations for simulated actions. Cross-reference gaps with `PRD.md`.
