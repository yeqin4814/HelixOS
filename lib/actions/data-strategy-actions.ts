"use server"

import { revalidatePath } from "next/cache"
import { loadLicenseLedger } from "@/lib/services/partnership/license-ledger"
import {
  loadStrategyDispositions,
  saveStrategyDisposition,
  clearStrategyDisposition,
} from "@/lib/services/partnership/strategy-disposition-store"
import {
  buildDataStrategyBoard,
  type DataStrategyBoard,
} from "@/lib/domain/partnerships/data-strategy"
import { isStrategyDispositionAction } from "@/lib/domain/partnerships/strategy-disposition"

/**
 * Data Strategy board server actions (Data Council).
 *
 * These power the live `?tool=strategy` cockpit: the board is fused from the
 * LIVE license ledger (`loadLicenseLedger`) joined with recorded dispositions
 * (`loadStrategyDispositions`). All scoring stays in the pure engines behind
 * `buildDataStrategyBoard` — these actions only load inputs, persist decisions,
 * and re-fuse. The returned `DataStrategyBoard` is plain data (serialisable
 * across the action boundary).
 */

/** Loads the live, disposition-merged board. */
export async function getDataStrategyBoardAction(): Promise<DataStrategyBoard> {
  const [licenses, dispositions] = await Promise.all([
    loadLicenseLedger(),
    loadStrategyDispositions(),
  ])
  return buildDataStrategyBoard({ licenses, dispositions })
}

export interface RecordDispositionInput {
  needKey: string
  ta: string
  useCase: string
  action: string
  rationale?: string
}

/** Longest accepted rationale; longer input is rejected at the boundary. */
const MAX_RATIONALE_LENGTH = 2000
const MAX_KEY_LENGTH = 256

/**
 * Records a disposition for a need and returns the freshly re-fused board so
 * the caller can render the persisted decision without a second round-trip.
 * Validates the action, the need key (must equal `${ta}:${useCase}`), and the
 * rationale length at the trust boundary before any write.
 */
export async function recordStrategyDispositionAction(
  input: RecordDispositionInput
): Promise<DataStrategyBoard> {
  if (!isStrategyDispositionAction(input.action)) {
    throw new Error("Invalid disposition action")
  }
  if (!input.needKey || typeof input.needKey !== "string") {
    throw new Error("Missing need key")
  }
  if (input.needKey.length > MAX_KEY_LENGTH) {
    throw new Error("Need key too long")
  }
  // The need key is derived from (ta, useCase); reject mismatched/forged keys so
  // a client cannot persist rows for needs that don't exist on the board.
  if (input.needKey !== `${input.ta}:${input.useCase}`) {
    throw new Error("Need key does not match therapeutic area / use case")
  }
  if (input.rationale && input.rationale.length > MAX_RATIONALE_LENGTH) {
    throw new Error("Rationale too long")
  }
  await saveStrategyDisposition({
    needKey: input.needKey,
    ta: input.ta,
    useCase: input.useCase,
    action: input.action,
    rationale: input.rationale,
  })
  revalidatePath("/data-strategy")
  return getDataStrategyBoardAction()
}

/** Reopens a need (clears its disposition) and returns the re-fused board. */
export async function clearStrategyDispositionAction(
  needKey: string
): Promise<DataStrategyBoard> {
  if (!needKey || typeof needKey !== "string") {
    throw new Error("Missing need key")
  }
  await clearStrategyDisposition(needKey)
  revalidatePath("/data-strategy")
  return getDataStrategyBoardAction()
}
