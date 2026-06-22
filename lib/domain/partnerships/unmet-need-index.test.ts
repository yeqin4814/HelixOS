import { describe, it, expect } from "vitest"
import {
  applyFfpThreshold,
  computeUnmetNeedIndex,
  bandUnmetNeed,
  strategicWeightForTier,
  FFP_USABILITY_THRESHOLD,
  MAX_STRATEGIC_WEIGHT,
  type PortfolioTier,
  type UnmetNeedBand,
} from "@/lib/domain/partnerships/unmet-need-index"

describe("applyFfpThreshold — the 60% usability gate (verdict boundary)", () => {
  it("collapses anything below 0.60 to 0", () => {
    expect(applyFfpThreshold(0.59)).toBe(0)
    expect(applyFfpThreshold(0.35)).toBe(0)
    expect(applyFfpThreshold(0)).toBe(0)
  })

  it("passes 0.60 and above through unchanged (inclusive boundary)", () => {
    expect(applyFfpThreshold(0.6)).toBe(0.6)
    expect(applyFfpThreshold(0.75)).toBe(0.75)
    expect(applyFfpThreshold(1)).toBe(1)
  })

  it("uses the named threshold constant", () => {
    expect(FFP_USABILITY_THRESHOLD).toBe(0.6)
    expect(applyFfpThreshold(FFP_USABILITY_THRESHOLD - 0.0001)).toBe(0)
    expect(applyFfpThreshold(FFP_USABILITY_THRESHOLD)).toBe(FFP_USABILITY_THRESHOLD)
  })
})

describe("strategicWeightForTier — portfolio tier → weight", () => {
  it("maps Tier 1 flagship to the max weight and Tier 3 to the min", () => {
    expect(strategicWeightForTier("T1")).toBe(3.0)
    expect(strategicWeightForTier("T2")).toBe(2.0)
    expect(strategicWeightForTier("T3")).toBe(1.0)
    expect(MAX_STRATEGIC_WEIGHT).toBe(3.0)
  })
})

describe("computeUnmetNeedIndex — pure ranking score (§9.1)", () => {
  it("spikes UNI for a high-demand T1 structural gap (FFP fails → availability 0)", () => {
    // Oncology SCA: T1 (weight 3.0), demand 0.97, FFP 0.35 → fails → availability 0.
    const uni = computeUnmetNeedIndex({
      demandScore: 0.97,
      tier: "T1",
      ffpRaw: 0.35,
    })
    // Normalized: 0.97 * (3.0/3.0) * (1 - 0) = 0.97
    expect(uni).toBeCloseTo(0.97, 5)
  })

  it("drops UNI to near-zero when the internal asset passes the threshold", () => {
    // Cardiovascular RWE safety: T2, demand 0.7, FFP 0.75 → passes → availability 0.75.
    const uni = computeUnmetNeedIndex({
      demandScore: 0.7,
      tier: "T2",
      ffpRaw: 0.75,
    })
    // 0.7 * (2.0/3.0) * (1 - 0.75) = 0.7 * 0.6667 * 0.25 ≈ 0.1167
    expect(uni).toBeCloseTo((0.7 * (2 / 3)) * 0.25, 5)
    expect(uni).toBeLessThan(0.2)
  })

  it("at the FFP boundary (0.59 vs 0.60) the UNI changes discontinuously", () => {
    const below = computeUnmetNeedIndex({ demandScore: 0.8, tier: "T1", ffpRaw: 0.59 })
    const at = computeUnmetNeedIndex({ demandScore: 0.8, tier: "T1", ffpRaw: 0.6 })
    // Below: availability 0 → UNI = 0.8. At: availability 0.6 → UNI = 0.8 * 0.4 = 0.32.
    expect(below).toBeCloseTo(0.8, 5)
    expect(at).toBeCloseTo(0.8 * (1 - 0.6), 5)
    expect(below).toBeGreaterThan(at)
  })

  it("returns a score in [0, 1] and weights lower tiers down", () => {
    const t1 = computeUnmetNeedIndex({ demandScore: 1, tier: "T1", ffpRaw: 0 })
    const t3 = computeUnmetNeedIndex({ demandScore: 1, tier: "T3", ffpRaw: 0 })
    expect(t1).toBe(1)
    expect(t3).toBeCloseTo(1 / 3, 5)
    expect(t3).toBeLessThan(t1)
  })
})

describe("bandUnmetNeed — deterministic action band (maker/checker)", () => {
  const band = (
    demandScore: number,
    tier: PortfolioTier,
    ffpRaw: number
  ): UnmetNeedBand => {
    return bandUnmetNeed({ demandScore, ffpRaw })
  }

  it("OPTIMIZE when the internal asset passes the threshold (strong, deploy internally)", () => {
    // Row 3: cardiovascular RWE safety, FFP 0.75 passes, high demand.
    expect(band(0.7, "T2", 0.75)).toBe("OPTIMIZE")
  })

  it("CRITICAL GAP for a structural void with real demand (FFP far below threshold)", () => {
    // Row 1: oncology SCA, FFP 0.35 (poor longitudinal), high demand.
    expect(band(0.97, "T1", 0.35)).toBe("CRITICAL GAP")
  })

  it("TEMPORAL GAP for a near-miss with real demand (data exists but stale)", () => {
    // Row 2: immunology HCP seg, FFP 0.55 (12-mo lag), medium demand.
    expect(band(0.55, "T1", 0.55)).toBe("TEMPORAL GAP")
  })

  it("WATCHLIST for a data void with low demand (regardless of how bad FFP is)", () => {
    // Row 4: rare disease natural history, FFP 0.10, low demand (vol 5).
    expect(band(0.12, "T3", 0.1)).toBe("WATCHLIST")
  })

  it("low demand always lands WATCHLIST even with a structural void", () => {
    expect(band(0.15, "T1", 0.2)).toBe("WATCHLIST")
  })
})
