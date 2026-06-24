import { describe, expect, it } from "vitest"
import { buildApprovalTurn } from "@/components/features/protocol-engine/approval/approval-turn"

describe("Slice 3 – policy check card and signed-by badge", () => {
  it("buildApprovalTurn includes a policy-check card in the card sequence", () => {
    const turn = buildApprovalTurn({
      query: "approve pending gates",
      running: false,
      lifecycle: "in-review",
      phaseCount: 2,
      toolCount: 3,
    })

    const policyCard = turn.cards.find((c) => c.type === "policy-check")
    expect(policyCard).toBeDefined()
    expect(policyCard!.title.toLowerCase()).toContain("policy")
  })

  it("policy-check card includes a policy-status line and a missing-evidence line", () => {
    const turn = buildApprovalTurn({
      query: "approve pending gates",
      running: false,
      lifecycle: "in-review",
      phaseCount: 2,
      toolCount: 3,
    })

    const policyCard = turn.cards.find((c) => c.type === "policy-check")!
    const combinedLines = policyCard.lines.join("\n").toLowerCase()
    expect(combinedLines).toContain("policy")
    expect(combinedLines).toContain("evidence")
  })

  it("policy-check card appears before the actions card", () => {
    const turn = buildApprovalTurn({
      query: "approve pending gates",
      running: false,
      lifecycle: "in-review",
      phaseCount: 2,
      toolCount: 3,
    })

    const policyIdx = turn.cards.findIndex((c) => c.type === "policy-check")
    const actionsIdx = turn.cards.findIndex((c) => c.type === "actions")
    expect(policyIdx).toBeGreaterThanOrEqual(0)
    expect(actionsIdx).toBeGreaterThan(policyIdx)
  })

  it("buildApprovalTurn includes signedBy and signedAt fields when signedBy is provided", () => {
    const turn = buildApprovalTurn({
      query: "approve pending gates",
      running: false,
      lifecycle: "approved",
      phaseCount: 2,
      toolCount: 3,
      signedBy: "Dr. Sarah Chen",
      signedAt: "2026-06-24T10:00:00.000Z",
    })

    expect(turn.signedBy).toBe("Dr. Sarah Chen")
    expect(turn.signedAt).toBe("2026-06-24T10:00:00.000Z")
  })

  it("buildApprovalTurn has no signedBy fields when not provided", () => {
    const turn = buildApprovalTurn({
      query: "approve pending gates",
      running: false,
      lifecycle: "in-review",
      phaseCount: 2,
      toolCount: 3,
    })

    expect(turn.signedBy).toBeUndefined()
    expect(turn.signedAt).toBeUndefined()
  })
})
