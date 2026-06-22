/**
 * Strategy disposition — the human/agent decision recorded against an unmet
 * need on the Data Strategy board (Data Council).
 *
 * Pure value types + a server-boundary guard. This module deliberately holds NO
 * scoring and NO dependency on the board read-model so it can be imported from
 * both the pure domain (`data-strategy.ts`) and the persistence/server layers
 * without a cycle. The disposition is an OUTPUT of a decision — it never feeds
 * back into any verdict engine (P10 verdict-boundary discipline).
 */

/** The four mutually-exclusive courses of action for an unmet need. */
export type StrategyDispositionAction =
  | "reuse-internal"
  | "source-externally"
  | "commission-ffp"
  | "defer-watch"

/** A recorded decision for one need (keyed by `${ta}:${useCase}`). */
export interface StrategyDisposition {
  action: StrategyDispositionAction
  /** Optional free-text justification captured at decision time. */
  rationale?: string
  /** ISO-8601 timestamp the decision was recorded. */
  decidedAt: string
  /** Actor that recorded the decision (user id or agent label). */
  decidedBy?: string
}

/** Display metadata for the disposition control set (ordered for the UI). */
export const STRATEGY_DISPOSITION_ACTIONS: ReadonlyArray<{
  id: StrategyDispositionAction
  label: string
  /** One-line description of what choosing this action commits to. */
  blurb: string
}> = [
  {
    id: "reuse-internal",
    label: "Reuse internal",
    blurb: "Cover the need from an existing licensed asset — avoid duplicate spend.",
  },
  {
    id: "source-externally",
    label: "Source externally",
    blurb: "No internal coverage — open a sourcing run for a new external buy.",
  },
  {
    id: "commission-ffp",
    label: "Commission FFP",
    blurb: "Fit is borderline — commission a fit-for-purpose assessment before buying.",
  },
  {
    id: "defer-watch",
    label: "Defer to watch",
    blurb: "Demand is low or premature — keep on the watchlist, no spend yet.",
  },
]

const VALID_ACTIONS: ReadonlySet<string> = new Set<StrategyDispositionAction>([
  "reuse-internal",
  "source-externally",
  "commission-ffp",
  "defer-watch",
])

/**
 * Server-boundary guard: validates an untrusted action string before it is
 * persisted. Returns true only for the four known actions (OWASP input
 * validation at the trust boundary).
 */
export function isStrategyDispositionAction(
  value: unknown
): value is StrategyDispositionAction {
  return typeof value === "string" && VALID_ACTIONS.has(value)
}

/** Human label for a disposition action (falls back to the raw id). */
export function strategyDispositionLabel(action: StrategyDispositionAction): string {
  return STRATEGY_DISPOSITION_ACTIONS.find((a) => a.id === action)?.label ?? action
}
