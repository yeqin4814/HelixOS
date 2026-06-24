import { describe, it, expect } from "vitest"
import { createMockProtocolEditorService } from "@/components/features/protocol-engine/editor/mock-editor-service"
import { applyApprovalActionToGate } from "@/components/features/protocol-engine/approval/approval-action-handler"

describe("approval action audit trail", () => {
  it("approve action appends a gate activity entry with kind=gate and label containing 'approve'", async () => {
    const service = createMockProtocolEditorService("hlx-204-201")
    const initial = await service.load()
    const gateId = initial.openGate!.id
    const initialCount = initial.activity.length

    await applyApprovalActionToGate({
      event: { type: "approve", query: "approve pending protocol gates" },
      openGateId: gateId,
      decideGate: (decision) => service.decideGate(decision),
    })

    const after = await service.load()

    expect(after.activity.length).toBe(initialCount + 1)
    const trailEntry = after.activity[after.activity.length - 1]
    expect(trailEntry.kind).toBe("gate")
    expect(trailEntry.agentId).toBe("human")
    expect(trailEntry.label.toLowerCase()).toContain("approve")
  })

  it("regenerate action appends a gate activity entry with payload details in trail", async () => {
    const service = createMockProtocolEditorService("hlx-204-201")
    const initial = await service.load()
    const gateId = initial.openGate!.id
    const initialCount = initial.activity.length

    await applyApprovalActionToGate({
      event: { type: "regenerate", query: "tighten dropout assumptions" },
      openGateId: gateId,
      decideGate: (decision) => service.decideGate(decision),
    })

    const after = await service.load()

    expect(after.activity.length).toBe(initialCount + 1)
    const trailEntry = after.activity[after.activity.length - 1]
    expect(trailEntry.kind).toBe("gate")
    expect(trailEntry.agentId).toBe("human")
    expect(trailEntry.label.toLowerCase()).toContain("regenerate")
    expect(trailEntry.detail).toContain("tighten dropout assumptions")
  })

  it("non-gate action (route-compliance) does not add an activity entry", async () => {
    const service = createMockProtocolEditorService("hlx-204-201")
    const initial = await service.load()
    const initialCount = initial.activity.length

    await applyApprovalActionToGate({
      event: { type: "route-compliance", query: "route to reviewer" },
      openGateId: "gate-stat-1",
      decideGate: (decision) => service.decideGate(decision),
    })

    const after = await service.load()
    expect(after.activity.length).toBe(initialCount)
  })
})
