import { describe, expect, it } from "vitest"
import { buildApprovalTurn, isApprovalIntent } from "@/components/features/protocol-engine/approval/approval-turn"

describe("approval-turn", () => {
  it("detects approval-oriented intent", () => {
    expect(isApprovalIntent("approve pending protocol gates")).toBe(true)
    expect(isApprovalIntent("show me protocol evidence")).toBe(false)
  })

  it("builds deterministic scaffold card sequence", () => {
    const vm = buildApprovalTurn({
      query: "approve pending protocol gates",
      running: false,
      lifecycle: "in_review",
      phaseCount: 2,
      toolCount: 3,
    })

    expect(vm.status).toBe("ready")
    expect(vm.cards.map((c) => c.type)).toEqual([
      "queue-summary",
      "risk-compliance",
      "candidate-decision",
      "evidence-trace",
      "policy-check",
      "actions",
    ])
    expect(vm.cards.at(-1)?.actions?.length).toBeGreaterThan(0)
  })
})
