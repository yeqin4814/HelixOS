/**
 * Portfolio Audit Queue — a demand-side read-model that audits every pending
 * data acquisition request against the live license ledger (Data Council).
 *
 * Pure: it runs the deterministic `auditDataRequest` engine per request and
 * carries the result forward, merges any recorded decision, derives counting
 * KPIs, and ranks the queue (intercepts first, then by spend at risk). It adds
 * NO new scoring — the intercept/proceed verdict and savings originate in the
 * auditor engine (P10 verdict boundary). No DB, no LLM, no React.
 */

import {
  auditDataRequest,
  type DataRequest,
  type LicenseRecord,
  type PortfolioAuditResult,
} from "@/lib/domain/partnerships/portfolio-auditor"
import type {
  AuditDecision,
  AuditDecisionAction,
} from "@/lib/domain/partnerships/audit-decision"

/** A pending external data buy awaiting review, as held in the request ledger. */
export interface PendingDataRequest extends DataRequest {
  id: string
  requestedBy?: string
  requestedAt?: string
}

/** One audited request: the request, its auditor verdict, and any decision. */
export interface AuditQueueItem {
  request: PendingDataRequest
  audit: PortfolioAuditResult
  /** Recorded human/agent decision; null until reviewed. */
  decision: AuditDecision | null
}

/** Queue KPIs derived purely by counting/summing. */
export interface AuditQueueKpis {
  totalRequests: number
  /** Requests the auditor would intercept (reuse instead of buy). */
  interceptCount: number
  /** Sum of avoidable spend across intercepting requests. */
  avoidableSpend: number
  /** Requests carrying a recorded decision. */
  decidedCount: number
}

export interface AuditQueueBoard {
  kpis: AuditQueueKpis
  items: AuditQueueItem[]
}

export interface BuildAuditQueueOptions {
  requests: PendingDataRequest[]
  licenses: LicenseRecord[]
  /** Recorded decisions keyed by request id; merged onto each item. */
  decisions?: Record<string, AuditDecision>
}

function computeKpis(items: AuditQueueItem[]): AuditQueueKpis {
  const totalRequests = items.length
  const interceptCount = items.filter((i) => i.audit.decision === "intercept").length
  const avoidableSpend = items.reduce(
    (sum, i) => sum + (i.audit.decision === "intercept" ? i.audit.estimatedSavings : 0),
    0
  )
  const decidedCount = items.filter((i) => i.decision !== null).length
  return { totalRequests, interceptCount, avoidableSpend, decidedCount }
}

/**
 * Recommends the decision for an audited request from its verdict only — a pure
 * read, no new scoring: an interception ⇒ reuse the internal asset; otherwise
 * the external purchase is justified. The reviewer still decides (and may hold).
 */
export function recommendAuditDecision(item: AuditQueueItem): AuditDecisionAction {
  return item.audit.decision === "intercept" ? "reuse-internal" : "approve-purchase"
}

/**
 * Builds the audit queue: audits each request against the licenses, merges any
 * recorded decision, ranks intercepts first then by spend at risk, and derives
 * KPIs. Pure — same inputs always yield the same board.
 */
export function buildAuditQueue(opts: BuildAuditQueueOptions): AuditQueueBoard {
  const items: AuditQueueItem[] = opts.requests.map((request) => ({
    request,
    audit: auditDataRequest(request, opts.licenses),
    decision: opts.decisions?.[request.id] ?? null,
  }))

  items.sort((a, b) => {
    // Intercepting requests (actionable savings) rank first.
    const aIntercept = a.audit.decision === "intercept" ? 1 : 0
    const bIntercept = b.audit.decision === "intercept" ? 1 : 0
    if (aIntercept !== bIntercept) return bIntercept - aIntercept
    // Then by spend at risk (estimated cost) descending.
    return b.request.estimatedCost - a.request.estimatedCost
  })

  return { kpis: computeKpis(items), items }
}
