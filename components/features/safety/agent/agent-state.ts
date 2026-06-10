/**
 * Safety agent state contract.
 *
 * The CopilotKit `useAgent({ agentId: "safety-agent" }).agent.state` is typed
 * as `unknown` at the SDK boundary. This module defines the **single source of
 * truth** for what fields the safety agent emits and provides a parser that
 * normalizes raw state into a strongly-typed shape with safe defaults. All UI
 * consumers MUST go through `parseSafetyAgentState` instead of casting
 * `agent.state as Record<string, unknown>`.
 */

export interface SafetyAgentStepCount {
  label: string
  value: string
}

export interface SafetyAgentState {
  /** Active research query the agent is running. */
  query: string | null
  /** Agent's current ambient insight / reasoning summary. */
  insight: string | null
  /** Active filter chips applied to the agent's search scope. */
  filters: string[]
  /** Numeric step counters (e.g. search hits, evidence objects). */
  stepCounts: SafetyAgentStepCount[]
  /** Workflow step ids the agent has already finished. */
  completedSteps: string[]
  /** Currently in-progress workflow step id. */
  workflowStep: string | null
  /** Free-form detail line about the in-progress step. */
  stepDetail: string | null
  /** Legacy field still consumed by parts of the UI. */
  step: string | null
  /** Optional next-action hint shown in the agent panel. */
  suggestedAction: string | null
}

export const EMPTY_SAFETY_AGENT_STATE: SafetyAgentState = {
  query: null,
  insight: null,
  filters: [],
  stepCounts: [],
  completedSteps: [],
  workflowStep: null,
  stepDetail: null,
  step: null,
  suggestedAction: null,
}

function trimmedString(value: unknown): string | null {
  if (typeof value !== "string") return null
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : null
}

function stringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.filter(
    (entry): entry is string => typeof entry === "string" && entry.trim().length > 0,
  )
}

function stepCountArray(value: unknown): SafetyAgentStepCount[] {
  if (!Array.isArray(value)) return []
  return value.filter(
    (entry): entry is SafetyAgentStepCount =>
      Boolean(entry) &&
      typeof entry === "object" &&
      typeof (entry as { label?: unknown }).label === "string" &&
      typeof (entry as { value?: unknown }).value === "string",
  )
}

export function parseSafetyAgentState(raw: unknown): SafetyAgentState {
  if (!raw || typeof raw !== "object") {
    return EMPTY_SAFETY_AGENT_STATE
  }

  const source = raw as Record<string, unknown>
  return {
    query: trimmedString(source.query),
    insight: trimmedString(source.insight),
    filters: stringArray(source.filters),
    stepCounts: stepCountArray(source.stepCounts),
    completedSteps: stringArray(source.completedSteps),
    workflowStep: trimmedString(source.workflowStep),
    stepDetail: trimmedString(source.stepDetail),
    step: trimmedString(source.step) ?? trimmedString(source.workflowStep),
    suggestedAction: trimmedString(source.suggestedAction),
  }
}
