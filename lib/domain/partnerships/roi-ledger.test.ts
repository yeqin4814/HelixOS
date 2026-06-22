import { describe, it, expect } from "vitest"
import {
  summarizeRoi,
  rankRoiLedger,
  ROI_LEDGER,
  type RoiRecord,
} from "@/lib/domain/partnerships/roi-ledger"

const record = (over: Partial<RoiRecord> = {}): RoiRecord => ({
  assetFqn: "HelixMarketplace.Market_Access_Analytics",
  vendorFqn: "Vendor.IQVIA",
  annualCost: 250_000,
  events: [
    { kind: "pipeline-progression", description: "CV launch readiness", valueUsd: 400_000, occurredAt: "2026-03-01" },
    { kind: "submission", description: "FDA RWE package", valueUsd: 350_000, occurredAt: "2026-05-01" },
  ],
  ...over,
})

describe("summarizeRoi — value attribution per dataset (§9)", () => {
  it("sums attributed value and computes the ROI multiple + net value", () => {
    const s = summarizeRoi(record())
    expect(s.totalAttributedValue).toBe(750_000)
    expect(s.annualCost).toBe(250_000)
    expect(s.roiMultiple).toBeCloseTo(3.0, 5) // 750k / 250k
    expect(s.netValue).toBe(500_000) // 750k - 250k
  })

  it("handles a dataset with no realized value yet (ROI 0, negative net)", () => {
    const s = summarizeRoi(record({ events: [] }))
    expect(s.totalAttributedValue).toBe(0)
    expect(s.roiMultiple).toBe(0)
    expect(s.netValue).toBe(-250_000)
  })

  it("treats a zero-cost asset as having no finite multiple (guards divide-by-zero)", () => {
    const s = summarizeRoi(record({ annualCost: 0 }))
    expect(Number.isFinite(s.roiMultiple)).toBe(true)
    expect(s.roiMultiple).toBe(0)
    expect(s.netValue).toBe(750_000)
  })
})

describe("rankRoiLedger — leaderboard by ROI multiple", () => {
  it("ranks records by ROI multiple descending", () => {
    const ranked = rankRoiLedger([
      record({ assetFqn: "A.low", annualCost: 500_000 }), // 750k/500k = 1.5
      record({ assetFqn: "B.high", annualCost: 100_000 }), // 750k/100k = 7.5
    ])
    expect(ranked[0].assetFqn).toBe("B.high")
    expect(ranked[1].assetFqn).toBe("A.low")
    expect(ranked[0].roiMultiple).toBeGreaterThan(ranked[1].roiMultiple)
  })
})

describe("seed data sanity", () => {
  it("ships a non-empty ROI ledger", () => {
    expect(ROI_LEDGER.length).toBeGreaterThan(0)
  })
})
