/**
 * Wire + domain types for the Protocol Center streaming agent (Slice 1).
 * Mirrors the Quality module's event contract. Slice 1 surfaces the existing
 * LangGraph loop; lifecycle banding (qualityScore → state) is Slice 2.
 */

import type { LifecycleState } from "@helix/protocol"

/** Phases surfaced to the UI as the authoring loop advances. */
export type ProtocolPhase =
  | "intake"
  | "planning"
  | "researching"
  | "drafting"
  | "critique"
  | "validating"
  | "refining"
  | "complete"

export const PROTOCOL_PHASE_ORDER: ProtocolPhase[] = [
  "intake",
  "planning",
  "researching",
  "drafting",
  "critique",
  "validating",
  "refining",
  "complete",
]

export const PROTOCOL_PHASE_LABELS: Record<ProtocolPhase, string> = {
  intake: "Receiving authoring intent",
  planning: "Planning study design",
  researching: "Grounding in evidence",
  drafting: "Drafting protocol",
  critique: "Critiquing draft",
  validating: "Validating against compliance rules",
  refining: "Applying self-correction",
  complete: "Draft complete",
}

export function protocolPhaseStep(phase: ProtocolPhase): number {
  return PROTOCOL_PHASE_ORDER.indexOf(phase) + 1
}

/** The structured authoring result delivered on the `complete` event. */
export type ProtocolProcessOutput = {
  draft: string
  picoSummary: string
  findings: string[]
  qualityScore: number
  iterations: number
  /** Document lifecycle state, computed at the verdict boundary (S2). */
  lifecycle: LifecycleState
  studyType?: string
  methodology?: string
  orchestration: { engine: "langgraph"; modelTier: "reasoning" }
}

/** Events streamed from the orchestrator to the route/hook. */
export type ProtocolStreamEvent =
  | { type: "phase"; phase: ProtocolPhase; step: number; label: string }
  | { type: "delta"; token: string }
  | { type: "tool-call"; name: string; detail: string }
  | { type: "complete"; output: ProtocolProcessOutput }
  | { type: "error"; message: string }

export type ProtocolProcessInput = {
  query: string
  threadId: string
  userId?: string
}
