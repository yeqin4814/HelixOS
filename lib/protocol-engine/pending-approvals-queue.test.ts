import { describe, expect, it } from "vitest"
import { buildPendingApprovalsQueue } from "@/components/features/protocol-engine/mission/pending-approvals-queue"
import type { TherapeuticArea } from "@helix/protocol"

const NOW = "2026-06-24T10:00:00.000Z"

const MOCK_PORTFOLIO: TherapeuticArea[] = [
  {
    id: "ta-1",
    name: "Oncology",
    programs: [
      {
        id: "prog-1",
        compoundCode: "HLX-551",
        name: "HLX-551",
        protocols: [
          {
            id: "prot-low",
            studyCode: "HLX-551-101",
            title: "HLX-551 Phase I",
            phase: "phase-1",
            indication: "Advanced tumors",
            lifecycle: "in-review",
            openGateCount: 1,
            activeAgents: ["compliance-agent"],
            updatedAt: "2026-06-23T10:00:00.000Z", // 24h ago
          },
          {
            id: "prot-high",
            studyCode: "HLX-551-202",
            title: "HLX-551 Phase II",
            phase: "phase-2",
            indication: "NSCLC",
            lifecycle: "in-review",
            openGateCount: 4,
            activeAgents: ["compliance-agent", "authoring-agent"],
            updatedAt: "2026-06-22T10:00:00.000Z", // 48h ago — high risk + older
          },
          {
            id: "prot-zero",
            studyCode: "HLX-551-303",
            title: "HLX-551 Phase III",
            phase: "phase-3",
            indication: "NSCLC",
            lifecycle: "approved", // no open gates
            openGateCount: 0,
            activeAgents: [],
            updatedAt: "2026-06-24T09:00:00.000Z",
          },
        ],
      },
    ],
  },
]

describe("buildPendingApprovalsQueue", () => {
  it("excludes protocols with no open gates", () => {
    const queue = buildPendingApprovalsQueue(MOCK_PORTFOLIO, NOW)
    const ids = queue.map((e) => e.protocolId)
    expect(ids).not.toContain("prot-zero")
  })

  it("sorts high gate-count before low gate-count", () => {
    const queue = buildPendingApprovalsQueue(MOCK_PORTFOLIO, NOW)
    const ids = queue.map((e) => e.protocolId)
    expect(ids.indexOf("prot-high")).toBeLessThan(ids.indexOf("prot-low"))
  })

  it("each entry has riskLevel high/medium/low derived from openGateCount", () => {
    const queue = buildPendingApprovalsQueue(MOCK_PORTFOLIO, NOW)
    const high = queue.find((e) => e.protocolId === "prot-high")!
    const low = queue.find((e) => e.protocolId === "prot-low")!
    expect(high.riskLevel).toBe("high")
    expect(low.riskLevel).toBe("low")
  })

  it("each entry exposes ageHours derived from updatedAt vs now", () => {
    const queue = buildPendingApprovalsQueue(MOCK_PORTFOLIO, NOW)
    const low = queue.find((e) => e.protocolId === "prot-low")!
    const high = queue.find((e) => e.protocolId === "prot-high")!
    // prot-low is ~24h old, prot-high is ~48h old
    expect(low.ageHours).toBeGreaterThanOrEqual(23)
    expect(high.ageHours).toBeGreaterThanOrEqual(47)
  })

  it("entries include protocolId, studyCode, title, openGateCount", () => {
    const queue = buildPendingApprovalsQueue(MOCK_PORTFOLIO, NOW)
    const entry = queue[0]
    expect(entry.protocolId).toBeDefined()
    expect(entry.studyCode).toBeDefined()
    expect(entry.title).toBeDefined()
    expect(typeof entry.openGateCount).toBe("number")
  })
})
