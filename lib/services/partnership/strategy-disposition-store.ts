/**
 * Strategy disposition store — persists human/agent decisions taken against
 * unmet needs on the Data Strategy board (Data Council).
 *
 * Server-only: imported by the `data-strategy` server actions. The table is
 * created lazily and idempotently on first use (`CREATE TABLE IF NOT EXISTS`)
 * so the store is self-contained and does not depend on bootstrap ordering —
 * the schema is owned here, the single source of truth for this table.
 *
 * Rows are keyed by `${ta}:${useCase}` (the board's `strategyNeedKey`) so a
 * disposition merges back onto exactly one need. Writes are UPSERTs: re-deciding
 * a need overwrites the prior choice rather than accumulating history.
 */

import "server-only"
import { db } from "@/lib/db"
import {
  isStrategyDispositionAction,
  type StrategyDisposition,
  type StrategyDispositionAction,
} from "@/lib/domain/partnerships/strategy-disposition"

interface DispositionRow {
  need_key: string
  ta: string
  use_case: string
  action: string
  rationale: string | null
  decided_at: string
  decided_by: string | null
}

let tableReady = false

/** Idempotently ensures the table exists. Cached per-process after first call. */
async function ensureTable(): Promise<void> {
  if (tableReady) return
  await db.execute(
    `CREATE TABLE IF NOT EXISTS strategy_dispositions (
       need_key TEXT PRIMARY KEY,
       ta TEXT NOT NULL,
       use_case TEXT NOT NULL,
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
 * Loads all recorded dispositions keyed by need key. Rows whose `action` is not
 * a recognised disposition (e.g. left over from a schema change) are skipped so
 * a corrupt row can never poison the board.
 */
export async function loadStrategyDispositions(): Promise<
  Record<string, StrategyDisposition>
> {
  await ensureTable()
  const rows = (await db.query(
    `SELECT need_key, ta, use_case, action, rationale, decided_at, decided_by
     FROM strategy_dispositions`,
    []
  )) as unknown as DispositionRow[]

  const result: Record<string, StrategyDisposition> = {}
  for (const row of rows ?? []) {
    if (!isStrategyDispositionAction(row.action)) continue
    result[row.need_key] = {
      action: row.action,
      rationale: row.rationale ?? undefined,
      decidedAt: row.decided_at,
      decidedBy: row.decided_by ?? undefined,
    }
  }
  return result
}

export interface SaveStrategyDispositionInput {
  needKey: string
  ta: string
  useCase: string
  action: StrategyDispositionAction
  rationale?: string
  decidedBy?: string
}

/**
 * Records (or overwrites) the disposition for a need. The caller is responsible
 * for validating `action` at the trust boundary; this asserts it again as a
 * defence-in-depth guard before any write.
 */
export async function saveStrategyDisposition(
  input: SaveStrategyDispositionInput
): Promise<StrategyDisposition> {
  if (!isStrategyDispositionAction(input.action)) {
    throw new Error(`Invalid disposition action: ${String(input.action)}`)
  }
  await ensureTable()
  const decidedAt = new Date().toISOString()
  await db.execute(
    `INSERT INTO strategy_dispositions
       (need_key, ta, use_case, action, rationale, decided_at, decided_by)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(need_key) DO UPDATE SET
       ta = excluded.ta,
       use_case = excluded.use_case,
       action = excluded.action,
       rationale = excluded.rationale,
       decided_at = excluded.decided_at,
       decided_by = excluded.decided_by`,
    [
      input.needKey,
      input.ta,
      input.useCase,
      input.action,
      input.rationale ?? null,
      decidedAt,
      input.decidedBy ?? null,
    ]
  )
  return {
    action: input.action,
    rationale: input.rationale,
    decidedAt,
    decidedBy: input.decidedBy,
  }
}

/** Removes the disposition for a need (reopen). No-op if none exists. */
export async function clearStrategyDisposition(needKey: string): Promise<void> {
  await ensureTable()
  await db.execute(`DELETE FROM strategy_dispositions WHERE need_key = ?`, [needKey])
}
