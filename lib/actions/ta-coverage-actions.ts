"use server"

import { loadStrategyDispositions } from "@/lib/services/partnership/strategy-disposition-store"
import {
  buildCoverageBoard,
  type CoverageBoard,
} from "@/lib/domain/partnerships/coverage-board"

/**
 * TA Coverage board server action (Data Council).
 *
 * Powers the live `?tool=coverage` triage surface. The coverage analysis runs
 * server-side and is merged with the SAME disposition ledger as the strategy
 * cockpit, so decisions stay in sync across the two views. Recording/reopening a
 * disposition reuses the strategy actions (`recordStrategyDispositionAction` /
 * `clearStrategyDispositionAction`) — there is one decision ledger, surfaced in
 * two places. The returned board is plain, serialisable data.
 */
export async function getCoverageBoardAction(): Promise<CoverageBoard> {
  const dispositions = await loadStrategyDispositions()
  return buildCoverageBoard({ dispositions })
}
