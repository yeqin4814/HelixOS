# CopilotKit Safety Agent Contract

This document captures the backend contract implied by the live Safety frontend.

Current status: the frontend expects this contract today, but no in-repo backend implementation was found for the Safety-specific tool names or state fields.

## Agent identity

- Agent ID: `safety-agent`
- Provider mount: Safety workspace only
- Runtime endpoint: `/api/copilotkit`

## Required state shape

The frontend reads these fields from `agent.state`.

| Field | Type | Used for |
| --- | --- | --- |
| `step` | `string` | Primary live status label in header and command bar |
| `progress` | `string` | Secondary fallback status label in command bar |
| `insight` | `string` | Ambient insight text in `useSafetyAgent()` |
| `suggestedAction` | `string` | Post-run recommendation card |
| `workflowStep` | `"detect" \| "screen" \| "extract" \| "assess" \| "export"` | Active workflow step in the stepper |
| `completedSteps` | `string[]` | Completed workflow steps |
| `stepDetail` | `string` | Fine-grained activity label while running |
| `detectCount` | `string \| number` | Optional count badge for the detect step |
| `screenCount` | `string \| number` | Optional count badge for the screen step |
| `extractCount` | `string \| number` | Optional count badge for the extract step |
| `assessCount` | `string \| number` | Optional count badge for the assess step |
| `exportCount` | `string \| number` | Optional count badge for the export step |

Notes:

- `agent.isRunning` comes from CopilotKit runtime state, not a custom field.
- The stepper treats `workflowStep` as authoritative over prop-driven fallback state.

## Frontend-originated command contract

The Safety workspace sends ordinary user chat messages through CopilotKit chat append APIs for quick actions and free-form commands.

In addition, `useSafetyAgent()` emits a custom event-shaped tool request:

```ts
{
  type: "tool_call",
  toolName: "safety_freeform_analysis",
  args: {
    prompt: string,
    signalId?: string,
    tab: "discovery" | "review" | "reports",
  },
}
```

Any backend implementation that wants to preserve current frontend behavior must either understand this emitted shape or replace the frontend emission path.

## Backend-to-frontend tool contract

### `screen_literature`

Purpose: human-in-the-loop screening of a candidate paper.

Arguments expected by the frontend:

```ts
{
  title: string,
  abstract?: string,
  relevanceScore?: number, // 0..5
  aiRecommendation?: "include" | "exclude",
  rationale?: string,
  pmid?: string,
}
```

Human response payload returned from the frontend:

```ts
{
  decision: "include" | "exclude",
  exclusionReason?: string,
  pmid?: string,
}
```

### `push_assessment`

Purpose: stream or finalize assessment text into the Safety panel.

Arguments expected by the frontend:

```ts
{
  content: string,
  isFinal?: boolean,
}
```

Behavior:

- If `isFinal` is false or omitted, the panel renders a drafting state.
- If `isFinal` is true, the panel exposes an accept-assessment action.

### `extract_evidence`

Purpose: render structured evidence extraction progress.

Arguments expected by the frontend:

```ts
{
  studyTitle?: string,
  studyType?: string,
  population?: string,
  finding?: string,
  confidence?: "high" | "medium" | "low",
  sourceQuote?: string,
}
```

Behavior:

- The frontend also consumes the runtime-provided tool render metadata: `name`, `status`, and `result`.
- `status === "complete"` switches the card from loading to completed rendering.

## Event semantics

The backend should stream normal AG-UI events so the CopilotKit agent can surface progress correctly.

Minimum expected behavior:

- Emit run lifecycle events such as `RUN_STARTED` and `RUN_FINISHED`.
- Emit assistant text message events for narrative output when applicable.
- Emit state snapshots or deltas as workflow progress changes.
- Invoke the named tool channels above when the UI needs HITL, assessment pushes, or extraction rendering.

## Source frontend surfaces

- `components/features/safety/agent/SafetyAgentPanel.tsx`
- `components/features/safety/agent/SafetyCommandBar.tsx`
- `components/features/safety/agent/AgentWorkflowStepper.tsx`
- `components/features/safety/agent/use-safety-agent.ts`