import type { HitlDecision } from "@helix/protocol"
import type { ApprovalActionType } from "./approval-turn"

export interface ApprovalActionDecisionInput {
  actionType: ApprovalActionType
  gateId: string | null | undefined
  query: string
}

export function mapApprovalActionToGateDecision(
  input: ApprovalActionDecisionInput,
): HitlDecision | null {
  const gateId = input.gateId?.trim()
  if (!gateId) return null

  const context = input.query.trim()

  switch (input.actionType) {
    case "approve":
      return { gateId, kind: "approve" }
    case "regenerate":
      return {
        gateId,
        kind: "regenerate",
        payload: `Approval action regenerate. Context: ${context}`,
      }
    case "override":
      return {
        gateId,
        kind: "override",
        payload: `Approval action override. Context: ${context}`,
      }
    case "route-compliance":
    default:
      return null
  }
}
