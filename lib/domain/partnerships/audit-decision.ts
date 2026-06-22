/**
 * Audit decision — the human/agent verdict recorded against a pending data
 * acquisition request on the Portfolio Auditor queue (Data Council).
 *
 * Pure value types + a server-boundary guard, mirroring `strategy-disposition`.
 * The decision is an OUTPUT of the human review — it never feeds back into the
 * `auditDataRequest` engine (P10 verdict-boundary discipline).
 */

/** The three mutually-exclusive verdicts a reviewer can record on a request. */
export type AuditDecisionAction =
  | "reuse-internal"
  | "approve-purchase"
  | "hold"

/** A recorded decision for one request (keyed by request id). */
export interface AuditDecision {
  action: AuditDecisionAction
  /** Optional free-text justification captured at decision time. */
  rationale?: string
  /** ISO-8601 timestamp the decision was recorded. */
  decidedAt: string
  /** Actor that recorded the decision (user id or agent label). */
  decidedBy?: string
}

/** Display metadata for the decision control set (ordered for the UI). */
export const AUDIT_DECISION_ACTIONS: ReadonlyArray<{
  id: AuditDecisionAction
  label: string
  /** One-line description of what choosing this action commits to. */
  blurb: string
}> = [
  {
    id: "reuse-internal",
    label: "Reuse internal",
    blurb: "Cover the request from the matched licensed asset — cancel the external buy.",
  },
  {
    id: "approve-purchase",
    label: "Approve purchase",
    blurb: "No usable internal asset — approve the external acquisition.",
  },
  {
    id: "hold",
    label: "Hold for review",
    blurb: "Park the request pending procurement or rights clarification.",
  },
]

const VALID_ACTIONS: ReadonlySet<string> = new Set<AuditDecisionAction>([
  "reuse-internal",
  "approve-purchase",
  "hold",
])

/**
 * Server-boundary guard: validates an untrusted action string before it is
 * persisted (OWASP input validation at the trust boundary).
 */
export function isAuditDecisionAction(value: unknown): value is AuditDecisionAction {
  return typeof value === "string" && VALID_ACTIONS.has(value)
}

/** Human label for a decision action (falls back to the raw id). */
export function auditDecisionLabel(action: AuditDecisionAction): string {
  return AUDIT_DECISION_ACTIONS.find((a) => a.id === action)?.label ?? action
}
