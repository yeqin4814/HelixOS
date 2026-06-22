import { describe, it, expect } from "vitest"
import {
  computeDemandScore,
  analyzeTaCoverage,
  TA_REQUEST_LEDGER,
  type RequestLedgerEntry,
} from "@/lib/domain/partnerships/ta-coverage"

const NOW = new Date("2026-06-14T00:00:00Z")

function entry(over: Partial<RequestLedgerEntry> = {}): RequestLedgerEntry {
  return {
    id: Math.random().toString(36).slice(2),
    ta: "oncology",
    brand: "BrandA",
    useCase: "synthetic-control-arm",
    modality: "ehr",
    region: "US",
    requestedAt: "2026-06-01T00:00:00Z",
    urgency: "high",
    requesterFn: "medical-affairs",
    ...over,
  }
}

describe("computeDemandScore — demand from the request ledger (§9.1)", () => {
  it("returns 0 when there are no in-window requests", () => {
    expect(computeDemandScore([], NOW)).toBe(0)
    // All requests older than the 90-day window.
    expect(
      computeDemandScore([entry({ requestedAt: "2025-01-01T00:00:00Z" })], NOW)
    ).toBe(0)
  })

  it("rises with volume, urgency, and cross-functional breadth, bounded in [0,1]", () => {
    const few = computeDemandScore([entry({ urgency: "low" })], NOW)
    const many = computeDemandScore(
      Array.from({ length: 12 }, (_, i) =>
        entry({ urgency: "high", requesterFn: `fn-${i % 4}` })
      ),
      NOW
    )
    expect(few).toBeGreaterThanOrEqual(0)
    expect(many).toBeLessThanOrEqual(1)
    expect(many).toBeGreaterThan(few)
  })

  it("ignores requests outside the rolling 90-day window", () => {
    const mixed = [
      entry({ requestedAt: "2026-06-01T00:00:00Z" }), // in window
      entry({ requestedAt: "2025-06-01T00:00:00Z" }), // out of window
    ]
    const inWindowOnly = [entry({ requestedAt: "2026-06-01T00:00:00Z" })]
    expect(computeDemandScore(mixed, NOW)).toBe(computeDemandScore(inWindowOnly, NOW))
  })
})

describe("analyzeTaCoverage — ranked board + three insight feeds (§9.1)", () => {
  const report = analyzeTaCoverage({ now: NOW })

  it("ranks gaps by UNI descending with oncology SCA as the critical #1", () => {
    expect(report.gaps.length).toBeGreaterThanOrEqual(4)
    // Sorted descending.
    for (let i = 1; i < report.gaps.length; i++) {
      expect(report.gaps[i - 1].uni).toBeGreaterThanOrEqual(report.gaps[i].uni)
    }
    const top = report.gaps[0]
    expect(top.ta).toBe("oncology")
    expect(top.useCase).toBe("synthetic-control-arm")
    expect(top.band).toBe("CRITICAL GAP")
    expect(top.uni).toBeGreaterThan(0.8)
  })

  it("bands the four canonical needs per the worked examples", () => {
    const byKey = new Map(report.gaps.map((g) => [`${g.ta}:${g.useCase}`, g]))
    expect(byKey.get("oncology:synthetic-control-arm")?.band).toBe("CRITICAL GAP")
    expect(byKey.get("immunology:hcp-segmentation")?.band).toBe("TEMPORAL GAP")
    expect(byKey.get("cardiovascular:rwe-safety")?.band).toBe("OPTIMIZE")
    expect(byKey.get("rare-disease:natural-history")?.band).toBe("WATCHLIST")
  })

  it("threshold-failure feed lists sub-60% needs and excludes the passing asset", () => {
    const failedKeys = report.thresholdFailures.map((f) => `${f.ta}:${f.useCase}`)
    expect(failedKeys).toContain("oncology:synthetic-control-arm")
    expect(failedKeys).toContain("immunology:hcp-segmentation")
    expect(failedKeys).toContain("rare-disease:natural-history")
    expect(failedKeys).not.toContain("cardiovascular:rwe-safety")
  })

  it("cross-brand feed bundles a (modality, region) requested by 2+ brands", () => {
    expect(report.crossBrand.length).toBeGreaterThanOrEqual(1)
    const bundle = report.crossBrand[0]
    expect(bundle.brands.length).toBeGreaterThanOrEqual(2)
    expect(bundle.modality).toBeTruthy()
    expect(bundle.region).toBeTruthy()
  })

  it("foresight feed alerts when a pipeline milestone outruns the sourcing runway", () => {
    expect(report.foresight.length).toBeGreaterThanOrEqual(1)
    const alert = report.foresight[0]
    expect(alert.etaMonths).toBeLessThanOrEqual(alert.sourcingRunwayMonths)
    expect(alert.coverage).toBeLessThan(1)
  })
})

describe("seed data sanity", () => {
  it("ships a non-empty request ledger", () => {
    expect(TA_REQUEST_LEDGER.length).toBeGreaterThan(0)
  })

  it("pins the /quality raw FFP per canonical need so band assertions can't silently drift", () => {
    // The worked-example bands depend on `/quality` landing each need's raw FFP
    // in a specific window (immunology TEMPORAL needs ffpRaw ∈ [0.5, 0.6)). This
    // snapshot guards the cross-module contract: a scorer drift fails HERE
    // explicitly instead of silently flipping a band downstream.
    const report = analyzeTaCoverage({ now: NOW })
    const ffpByKey = new Map(report.gaps.map((g) => [`${g.ta}:${g.useCase}`, g.ffpRaw]))
    expect(ffpByKey.get("oncology:synthetic-control-arm")).toBeCloseTo(0.35, 5)
    expect(ffpByKey.get("immunology:hcp-segmentation")).toBeCloseTo(0.55, 5)
    expect(ffpByKey.get("cardiovascular:rwe-safety")).toBeCloseTo(0.75, 5)
    expect(ffpByKey.get("rare-disease:natural-history")).toBeCloseTo(0.1, 5)
  })
})
