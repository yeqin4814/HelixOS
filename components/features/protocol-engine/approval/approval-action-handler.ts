import type { HitlDecision } from "@helix/protocol"
import type { ApprovalActionType } from "./approval-turn"
import { mapApprovalActionToGateDecision } from "./approval-action-mapper"

export interface ApprovalActionEvent {
  type: ApprovalActionType
  query: string
}

export interface ApplyApprovalActionToGateInput {
  event: ApprovalActionEvent
  openGateId: string | null | undefined
  decideGate: (decision: HitlDecision) => Promise<unknown>
}

export async function applyApprovalActionToGate(
  input: ApplyApprovalActionToGateInput,
): Promise<boolean> {
  const decision = mapApprovalActionToGateDecision({
    actionType: input.event.type,
    gateId: input.openGateId,
    query: input.event.query,
  })

  if (!decision) return false

  await input.decideGate(decision)
  return true
}
