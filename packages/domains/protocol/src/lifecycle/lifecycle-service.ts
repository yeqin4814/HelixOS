/**
 * Protocol lifecycle state machine (Slice 2) — pure, deterministic.
 *
 * Verdict-boundary rule (mirrors lib/domain/quality/quality-status-service.ts):
 * the model (maker) supplies qualityScore + findings; THIS service (checker)
 * decides the lifecycle gate. The state is never read back from model prose.
 *
 * Transition rules (design spec §9):
 *  - draft → in-review : AUTO only, when isReadyForReview() (signal-gated).
 *                        Never a manual transition — operators cannot bypass
 *                        the quality gate.
 *  - in-review → approved : MANUAL operator sign-off.
 *  - * → archived : MANUAL, from any non-archived state.
 *  - archived : terminal.
 */

import type { LifecycleState, LifecycleGateInput } from "./lifecycle-types"

/** Score at/above this (with zero critical findings) is review-eligible. */
export const IN_REVIEW_SCORE_THRESHOLD = 75

/** The deterministic gate: ready to auto-advance draft → in-review. */
export function isReadyForReview(input: LifecycleGateInput): boolean {
  return input.qualityScore >= IN_REVIEW_SCORE_THRESHOLD && input.criticalFindingCount === 0
}

/** Initial lifecycle for a fresh authoring run (auto-advance or stay draft). */
export function deriveInitialLifecycle(input: LifecycleGateInput): LifecycleState {
  return isReadyForReview(input) ? "in-review" : "draft"
}

/**
 * Allowed MANUAL transitions (operator-driven). `draft → in-review` is
 * deliberately absent — it is auto-only via deriveInitialLifecycle.
 */
const MANUAL_TRANSITIONS: Record<LifecycleState, readonly LifecycleState[]> = {
  draft: ["archived"],
  "in-review": ["approved", "archived"],
  approved: ["archived"],
  archived: [],
}

export function canTransition(from: LifecycleState, to: LifecycleState): boolean {
  return MANUAL_TRANSITIONS[from].includes(to)
}

export function applyManualTransition(from: LifecycleState, to: LifecycleState): LifecycleState {
  if (!canTransition(from, to)) {
    throw new Error(`Illegal lifecycle transition: ${from} → ${to}`)
  }
  return to
}
