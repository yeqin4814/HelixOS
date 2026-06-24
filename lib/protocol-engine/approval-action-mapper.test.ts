import { describe, expect, it } from "vitest"
import { mapApprovalActionToGateDecision } from "@/components/features/protocol-engine/approval/approval-action-mapper"

describe("mapApprovalActionToGateDecision", () => {
  it("maps approve action to approve gate decision", () => {
    expect(
      mapApprovalActionToGateDecision({
        actionType: "approve",
        gateId: "gate-1",
        query: "approve pending protocol gates",
      }),
    ).toEqual({
      gateId: "gate-1",
      kind: "approve",
    })
  })

  it("maps regenerate action to regenerate gate decision with deterministic payload", () => {
    expect(
      mapApprovalActionToGateDecision({
        actionType: "regenerate",
        gateId: "gate-2",
        query: "refresh recommendation with stricter boundary",
      }),
    ).toEqual({
      gateId: "gate-2",
      kind: "regenerate",
      payload:
        "Approval action regenerate. Context: refresh recommendation with stricter boundary",
    })
  })

  it("maps override action to override gate decision with deterministic payload", () => {
    expect(
      mapApprovalActionToGateDecision({
        actionType: "override",
        gateId: "gate-3",
        query: "override sample size recommendation",
      }),
    ).toEqual({
      gateId: "gate-3",
      kind: "override",
      payload: "Approval action override. Context: override sample size recommendation",
    })
  })

  it("returns null for non-gate actions", () => {
    expect(
      mapApprovalActionToGateDecision({
        actionType: "route-compliance",
        gateId: "gate-4",
        query: "route this to compliance",
      }),
    ).toBeNull()
  })

  it("returns null when gate id is missing", () => {
    expect(
      mapApprovalActionToGateDecision({
        actionType: "approve",
        gateId: "",
        query: "approve now",
      }),
    ).toBeNull()
  })
})
