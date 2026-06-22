/**
 * Data Council streaming contract — the family-neutral wire types shared by
 * every sub-agent orchestrator (alliance + portfolio).
 *
 * Previously these lived in `alliance-orchestrator.ts` under `Alliance*` names,
 * which was a leaky abstraction: a portfolio (audit / FFP / TA) run carried an
 * "alliance" identity and narrated alliance phase copy. This module makes the
 * contract neutral and resolves phase LABELS per family, so each run reads
 * correctly (an audit says "Scanning the data portfolio", not "Evaluating
 * vendor signals") while the phase KEYS + SSE shape stay identical — the route,
 * client, hook, and panel are unchanged structurally.
 */

import type { DataRequest } from "@/lib/domain/partnerships/portfolio-auditor"
import type { PartnershipStatus } from "@/lib/domain/partnerships/partnership-status-service"

/** Which orchestrator family a query/tool belongs to. */
export type DataCouncilFamily = "alliance" | "portfolio" | "agent"

/** The ordered phase keys every orchestrator emits (shared across families). */
export type DataCouncilPhase =
  | "intake"
  | "classifying"
  | "evaluating"
  | "synthesizing"
  | "complete"

const PHASE_ORDER: DataCouncilPhase[] = [
  "intake",
  "classifying",
  "evaluating",
  "synthesizing",
  "complete",
]

/** 1-based index of a phase in the checklist. */
export function phaseStep(phase: DataCouncilPhase): number {
  return PHASE_ORDER.indexOf(phase) + 1
}

/** Families that have a streaming UI (the `agent` family resolves to alliance copy). */
export type StreamingFamily = "alliance" | "portfolio"

/**
 * Per-family human labels for each phase. Keys are identical across families so
 * the checklist renders the same five steps; only the copy differs so a
 * portfolio run never narrates vendor-partnership work.
 */
const FAMILY_PHASE_LABELS: Record<StreamingFamily, Record<DataCouncilPhase, string>> = {
  alliance: {
    intake: "Receiving request",
    classifying: "Classifying partnership intent",
    evaluating: "Evaluating vendor signals",
    synthesizing: "Synthesizing alliance response",
    complete: "Response complete",
  },
  portfolio: {
    intake: "Receiving request",
    classifying: "Classifying portfolio intent",
    evaluating: "Scanning the data portfolio",
    synthesizing: "Synthesizing recommendation",
    complete: "Analysis complete",
  },
}

/** The label for a single phase in a family's vocabulary. */
export function phaseLabel(family: StreamingFamily, phase: DataCouncilPhase): string {
  return FAMILY_PHASE_LABELS[family][phase]
}

/** The full ordered label list (intake→complete) for a family's checklist. */
export function phaseLabelSequence(family: StreamingFamily): string[] {
  return PHASE_ORDER.map((phase) => FAMILY_PHASE_LABELS[family][phase])
}

/** The structured result an orchestrator surfaces to the UI. */
export type DataCouncilAssessmentResult = {
  /** The synthesized natural-language response. */
  response: string
  /** The classified intent (e.g. score_partnership, portfolio_audit, ta_coverage). */
  intent: string
  /** Optional numeric score (0–100) when the run produced one. */
  score?: number
  /** Status derived DETERMINISTICALLY from `score` (only set when score is). */
  status?: PartnershipStatus
}

export type DataCouncilProcessOutput = {
  assessment: DataCouncilAssessmentResult
  orchestration: {
    engine: "voltagent"
    modelTier: "reasoning"
  }
}

export type DataCouncilStreamEvent =
  | { type: "phase"; phase: DataCouncilPhase; step: number; label: string }
  | { type: "complete"; output: DataCouncilProcessOutput }
  | { type: "error"; message: string }

/**
 * The superset input every orchestrator accepts (LSP): alliance reads
 * `vendorId`, portfolio reads `request`. Both optional so a single
 * `DataCouncilStreamer` contract covers every family.
 */
export type DataCouncilProcessInput = {
  query: string
  threadId: string
  userId: string
  /** Alliance focus vendor; defaults to a neutral id when omitted. */
  vendorId?: string
  /** Portfolio structured audit request (live-audit path; see route note). */
  request?: DataRequest
}

/** Emits a `phase` event with the family-correct label. */
export function emitPhase(
  family: StreamingFamily,
  onEvent: (event: DataCouncilStreamEvent) => void,
  phase: DataCouncilPhase
): void {
  onEvent({
    type: "phase",
    phase,
    step: phaseStep(phase),
    label: phaseLabel(family, phase),
  })
}
