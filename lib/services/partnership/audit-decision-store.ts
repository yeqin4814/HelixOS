/**
 * Audit decision store — persists reviewer verdicts taken against pending data
 * acquisition requests on the Portfolio Auditor queue (Data Council).
 *
 * Server-only. The table is created lazily and idempotently on first use. Rows
 * are keyed by request id; writes are UPSERTs (re-deciding overwrites). Mirrors
 * the strategy-disposition store.
 */

import "server-only"
import { db } from "@/lib/db"
import {
  isAuditDecisionAction,
  type AuditDecision,
  type AuditDecisionAction,
} from "@/lib/domain/partnerships/audit-decision"

interface DecisionRow {
  request_id: string
  action: string
  rationale: string | null
  decided_at: string
  decided_by: string | null
}

let tableReady = false

async function ensureTable(): Promise<void> {
  if (tableReady) return
  await db.execute(
    `CREATE TABLE IF NOT EXISTS audit_request_decisions (
       request_id TEXT PRIMARY KEY,
       action TEXT NOT NULL,
       rationale TEXT,
       decided_at TEXT NOT NULL,
       decided_by TEXT
     )`,
    []
  )
  tableReady = true
}

/**
 * Loads all recorded decisions keyed by request id. Rows whose action is not a
 * recognised decision are skipped so a corrupt row cannot poison the queue.
 */
export async function loadAuditDecisions(): Promise<Record<string, AuditDecision>> {
  await ensureTable()
  const rows = (await db.query(
    `SELECT request_id, action, rationale, decided_at, decided_by
     FROM audit_request_decisions`,
    []
  )) as unknown as DecisionRow[]

  const result: Record<string, AuditDecision> = {}
  for (const row of rows ?? []) {
    if (!isAuditDecisionAction(row.action)) continue
    result[row.request_id] = {
      action: row.action,
      rationale: row.rationale ?? undefined,
      decidedAt: row.decided_at,
      decidedBy: row.decided_by ?? undefined,
    }
  }
  return result
}

export interface SaveAuditDecisionInput {
  requestId: string
  action: AuditDecisionAction
  rationale?: string
  decidedBy?: string
}

/**
 * Records (or overwrites) the decision for a request. Asserts the action again
 * as a defence-in-depth guard before any write.
 */
export async function saveAuditDecision(
  input: SaveAuditDecisionInput
): Promise<AuditDecision> {
  if (!isAuditDecisionAction(input.action)) {
    throw new Error(`Invalid audit decision action: ${String(input.action)}`)
  }
  await ensureTable()
  const decidedAt = new Date().toISOString()
  await db.execute(
    `INSERT INTO audit_request_decisions
       (request_id, action, rationale, decided_at, decided_by)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(request_id) DO UPDATE SET
       action = excluded.action,
       rationale = excluded.rationale,
       decided_at = excluded.decided_at,
       decided_by = excluded.decided_by`,
    [input.requestId, input.action, input.rationale ?? null, decidedAt, input.decidedBy ?? null]
  )
  return {
    action: input.action,
    rationale: input.rationale,
    decidedAt,
    decidedBy: input.decidedBy,
  }
}

/** Removes the decision for a request (reopen). No-op if none exists. */
export async function clearAuditDecision(requestId: string): Promise<void> {
  await ensureTable()
  await db.execute(`DELETE FROM audit_request_decisions WHERE request_id = ?`, [requestId])
}
