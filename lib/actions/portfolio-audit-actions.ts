"use server"

import { revalidatePath } from "next/cache"
import { loadLicenseLedger } from "@/lib/services/partnership/license-ledger"
import { loadPendingDataRequests } from "@/lib/services/partnership/request-ledger"
import {
  loadAuditDecisions,
  saveAuditDecision,
  clearAuditDecision,
} from "@/lib/services/partnership/audit-decision-store"
import {
  buildAuditQueue,
  type AuditQueueBoard,
} from "@/lib/domain/partnerships/audit-queue"
import { isAuditDecisionAction } from "@/lib/domain/partnerships/audit-decision"

/**
 * Portfolio Auditor queue server actions (Data Council).
 *
 * Power the live `?tool=portfolio` queue: pending data-acquisition requests are
 * audited against the LIVE license ledger and merged with recorded decisions.
 * The intercept/proceed verdict and savings stay in the pure `auditDataRequest`
 * engine behind `buildAuditQueue` — these actions only load inputs, persist
 * decisions, and re-build. The returned board is plain, serialisable data.
 */

/** Loads the live, decision-merged audit queue. */
export async function getAuditQueueAction(): Promise<AuditQueueBoard> {
  const [requests, licenses, decisions] = await Promise.all([
    loadPendingDataRequests(),
    loadLicenseLedger(),
    loadAuditDecisions(),
  ])
  return buildAuditQueue({ requests, licenses, decisions })
}

export interface RecordAuditDecisionInput {
  requestId: string
  action: string
  rationale?: string
}

const MAX_RATIONALE_LENGTH = 2000
const MAX_KEY_LENGTH = 256

/**
 * Records a decision for a request and returns the freshly re-built queue.
 * Validates the action and rationale length at the trust boundary.
 */
export async function recordAuditDecisionAction(
  input: RecordAuditDecisionInput
): Promise<AuditQueueBoard> {
  if (!isAuditDecisionAction(input.action)) {
    throw new Error("Invalid audit decision action")
  }
  if (!input.requestId || typeof input.requestId !== "string") {
    throw new Error("Missing request id")
  }
  if (input.requestId.length > MAX_KEY_LENGTH) {
    throw new Error("Request id too long")
  }
  if (input.rationale && input.rationale.length > MAX_RATIONALE_LENGTH) {
    throw new Error("Rationale too long")
  }
  await saveAuditDecision({
    requestId: input.requestId,
    action: input.action,
    rationale: input.rationale,
  })
  revalidatePath("/data-strategy")
  return getAuditQueueAction()
}

/** Reopens a request (clears its decision) and returns the re-built queue. */
export async function clearAuditDecisionAction(
  requestId: string
): Promise<AuditQueueBoard> {
  if (!requestId || typeof requestId !== "string") {
    throw new Error("Missing request id")
  }
  await clearAuditDecision(requestId)
  revalidatePath("/data-strategy")
  return getAuditQueueAction()
}
