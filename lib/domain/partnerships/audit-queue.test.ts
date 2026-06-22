import { describe, it, expect } from "vitest"
import {
  buildAuditQueue,
  recommendAuditDecision,
  type PendingDataRequest,
} from "@/lib/domain/partnerships/audit-queue"
import { resolvePortfolioDemoScenario } from "@/lib/agents/data-council/portfolio-demo-scenarios"

const licenses = resolvePortfolioDemoScenario("buy a regional claims dataset")!.licenses

// A request that overlaps the broad cross-functional IQVIA claims license → intercept.
const interceptReq: PendingDataRequest = {
  id: "req-cv",
  label: "Cardiovascular claims surveillance (external buy)",
  fingerprint: {
    patientCount: 80_000,
    longitudinalDepthMonths: 48,
    conditionCodes: ["I25", "I10"],
    modalities: ["claims"],
  },
  estimatedCost: 150_000,
}

// A request with no internal coverage (immunology) → proceed.
const proceedReq: PendingDataRequest = {
  id: "req-im",
  label: "Immunology EU EMR cohort (external buy)",
  fingerprint: {
    patientCount: 95_000,
    longitudinalDepthMonths: 36,
    conditionCodes: ["M05", "L40"],
    modalities: ["ehr"],
  },
  estimatedCost: 280_000,
}

describe("buildAuditQueue — audits requests against the live ledger (no new scoring)", () => {
  it("carries each auditor verdict verbatim and merges decisions by request id", () => {
    const board = buildAuditQueue({
      requests: [proceedReq, interceptReq],
      licenses,
      decisions: {
        "req-cv": { action: "reuse-internal", decidedAt: "2026-06-15T00:00:00Z" },
      },
    })
    const cv = board.items.find((i) => i.request.id === "req-cv")!
    const im = board.items.find((i) => i.request.id === "req-im")!
    expect(cv.audit.decision).toBe("intercept")
    expect(cv.audit.estimatedSavings).toBe(150_000)
    expect(cv.decision?.action).toBe("reuse-internal")
    expect(im.audit.decision).toBe("proceed")
    expect(im.decision).toBeNull()
  })

  it("ranks intercepts first, then by spend at risk descending", () => {
    const board = buildAuditQueue({ requests: [proceedReq, interceptReq], licenses })
    // interceptReq must come first despite a lower estimatedCost.
    expect(board.items[0].request.id).toBe("req-cv")
    expect(board.items[1].request.id).toBe("req-im")
  })

  it("derives KPIs purely by counting/summing", () => {
    const board = buildAuditQueue({
      requests: [proceedReq, interceptReq],
      licenses,
      decisions: { "req-cv": { action: "reuse-internal", decidedAt: "2026-06-15T00:00:00Z" } },
    })
    expect(board.kpis.totalRequests).toBe(2)
    expect(board.kpis.interceptCount).toBe(1)
    expect(board.kpis.avoidableSpend).toBe(150_000)
    expect(board.kpis.decidedCount).toBe(1)
  })
})

describe("recommendAuditDecision — pure read of the verdict", () => {
  it("recommends reuse-internal for an interception, approve-purchase otherwise", () => {
    const board = buildAuditQueue({ requests: [proceedReq, interceptReq], licenses })
    const cv = board.items.find((i) => i.request.id === "req-cv")!
    const im = board.items.find((i) => i.request.id === "req-im")!
    expect(recommendAuditDecision(cv)).toBe("reuse-internal")
    expect(recommendAuditDecision(im)).toBe("approve-purchase")
  })
})
