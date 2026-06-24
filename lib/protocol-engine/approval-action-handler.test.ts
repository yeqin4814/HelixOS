import { describe, expect, it, vi } from "vitest"
import { applyApprovalActionToGate } from "@/components/features/protocol-engine/approval/approval-action-handler"

describe("applyApprovalActionToGate", () => {
  it("applies approve action to decideGate", async () => {
    const decideGate = vi.fn().mockResolvedValue(undefined)

    const applied = await applyApprovalActionToGate({
      event: {
        type: "approve",
        query: "approve pending protocol gates",
      },
      openGateId: "gate-1",
      decideGate,
    })

    expect(applied).toBe(true)
    expect(decideGate).toHaveBeenCalledWith({
      gateId: "gate-1",
      kind: "approve",
    })
  })

  it("applies regenerate action with deterministic payload", async () => {
    const decideGate = vi.fn().mockResolvedValue(undefined)

    const applied = await applyApprovalActionToGate({
      event: {
        type: "regenerate",
        query: "tighten dropout assumptions",
      },
      openGateId: "gate-2",
      decideGate,
    })

    expect(applied).toBe(true)
    expect(decideGate).toHaveBeenCalledWith({
      gateId: "gate-2",
      kind: "regenerate",
      payload: "Approval action regenerate. Context: tighten dropout assumptions",
    })
  })

  it("returns false when no open gate id exists", async () => {
    const decideGate = vi.fn().mockResolvedValue(undefined)

    const applied = await applyApprovalActionToGate({
      event: {
        type: "approve",
        query: "approve now",
      },
      openGateId: null,
      decideGate,
    })

    expect(applied).toBe(false)
    expect(decideGate).not.toHaveBeenCalled()
  })

  it("returns false for non-gate actions", async () => {
    const decideGate = vi.fn().mockResolvedValue(undefined)

    const applied = await applyApprovalActionToGate({
      event: {
        type: "route-compliance",
        query: "route to reviewer",
      },
      openGateId: "gate-3",
      decideGate,
    })

    expect(applied).toBe(false)
    expect(decideGate).not.toHaveBeenCalled()
  })
})
