/**
 * Protocol document lifecycle — types (Slice 2).
 *
 * This is the DOCUMENT lifecycle (draft → in-review → approved → archived),
 * distinct from the orchestration-phase `status` on the legacy zustand store.
 * The state is COMPUTED at the verdict boundary (see lifecycle-service.ts) from
 * the model's numeric score + findings — never parsed from model prose.
 */

export type LifecycleState = "draft" | "in-review" | "approved" | "archived"

export const LIFECYCLE_ORDER: LifecycleState[] = [
  "draft",
  "in-review",
  "approved",
  "archived",
]

export const LIFECYCLE_LABELS: Record<LifecycleState, string> = {
  draft: "Draft",
  "in-review": "In review",
  approved: "Approved",
  archived: "Archived",
}

/** Inputs the verdict boundary bands into a lifecycle gate decision. */
export type LifecycleGateInput = {
  qualityScore: number
  criticalFindingCount: number
}
