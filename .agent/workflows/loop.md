---
description: Start an autonomous development mission using the Todd/Ollie/Rob/David fleet.
---

# /loop Mission Command Workflow

Use this command to initialize a collective development loop for a specific set of requirements.

### Usage
`/loop <mission_title> --desc "<detailed_requirements>"`

### Steps
1. **Initialize Collective Memory**: Seeding requirements into the Unified Brain.
2. **Dispatch Agent Fleet**: Activating Todd (Architect), Rob/Ollie (Developers), and David (Reviewer).
3. **Open Mission Control**: Launching the Agent Lab portal for monitoring.

// turbo
1. Start the mission loop:
```bash
npx ts-node symphony/src/dispatch.ts --title "$1" --desc "$2"
```

2. Open the Agent Lab Dashboard:
```bash
open symphony-lab/index.html
```

> [!TIP]
> Use the **Mission Command Console** in the dashboard to refine requirements mid-loop.
