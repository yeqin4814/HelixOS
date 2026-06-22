import { describe, it, expect } from "vitest"
import { buildDataStrategyBoard, filterStrategyBoard, recommendStrategyDisposition } from "@/lib/domain/partnerships/data-strategy"
import { analyzeTaCoverage } from "@/lib/domain/partnerships/ta-coverage"
import { auditDataRequest } from "@/lib/domain/partnerships/portfolio-auditor"
import { summarizeRoi } from "@/lib/domain/partnerships/roi-ledger"
import { STRATEGY_NEED_BINDINGS, strategyNeedKey } from "@/lib/domain/partnerships/data-strategy-bindings"
import { resolvePortfolioDemoScenario } from "@/lib/agents/data-council/portfolio-demo-scenarios"

const licenses = resolvePortfolioDemoScenario("buy a regional claims dataset")!.licenses

describe("buildDataStrategyBoard — demand-first fusion (no new scoring)", () => {
  it("uses TA coverage gaps as the spine, ranked by UNI desc", () => {
    const board = buildDataStrategyBoard({ licenses })
    const unis = board.needs.map((n) => n.uni)
    expect(unis).toEqual([...unis].sort((a, b) => b - a))
    expect(board.needs.length).toBeGreaterThan(0)
  })

  it("carries each engine's output verbatim (drift guard)", () => {
    const now = new Date()
    const report = analyzeTaCoverage({ now })
    const board = buildDataStrategyBoard({ licenses, now })
    for (const need of board.needs) {
      const gap = report.gaps.find((g) => g.ta === need.ta && g.useCase === need.useCase)!
      expect(need.uni).toBe(gap.uni)
      expect(need.ffpRaw).toBe(gap.ffpRaw)
      expect(need.band).toBe(gap.band)
      expect(need.demandScore).toBe(gap.demandScore)
      expect(need.availability).toBe(gap.availability)
      expect(need.tier).toBe(gap.tier)
      const binding = STRATEGY_NEED_BINDINGS[strategyNeedKey(need.ta, need.useCase)]
      if (binding) {
        expect(need.audit).toEqual(auditDataRequest(binding.request, board.licenses))
        expect(need.roi).toEqual(summarizeRoi(binding.roi))
      } else {
        expect(need.audit).toBeNull()
        expect(need.roi).toBeNull()
      }
    }
  })

  it("the oncology need intercepts against the demo licenses (binding wired correctly)", () => {
    const board = buildDataStrategyBoard({ licenses })
    const onc = board.needs.find((n) => n.ta === "oncology" && n.useCase === "synthetic-control-arm")!
    expect(onc.audit?.decision).toBe("intercept")
    expect(onc.audit?.estimatedSavings).toBeGreaterThan(0)
  })

  it("the cardiovascular OPTIMIZE need reuses the cross-functional IQVIA license (intercept)", () => {
    const board = buildDataStrategyBoard({ licenses })
    const cv = board.needs.find((n) => n.ta === "cardiovascular" && n.useCase === "rwe-safety")!
    expect(cv.audit?.decision).toBe("intercept")
    expect(cv.audit?.match?.license.vendorFqn).toBe("Vendor.IQVIA")
    expect(cv.roi?.roiMultiple).toBeGreaterThan(1)
  })

  it("the immunology TEMPORAL need has no internal coverage (proceed) with a maturing ROI", () => {
    const board = buildDataStrategyBoard({ licenses })
    const im = board.needs.find((n) => n.ta === "immunology" && n.useCase === "hcp-segmentation")!
    expect(im.audit?.decision).toBe("proceed")
    expect(im.audit?.match).toBeNull()
    expect(im.roi).not.toBeNull()
  })

  it("the rare-disease WATCHLIST need is intentionally unbound (no spend to attribute yet)", () => {
    const board = buildDataStrategyBoard({ licenses })
    const rare = board.needs.find((n) => n.ta === "rare-disease" && n.useCase === "natural-history")!
    expect(rare.audit).toBeNull()
    expect(rare.roi).toBeNull()
  })

  it("derives KPIs from the need set", () => {
    const board = buildDataStrategyBoard({ licenses })
    expect(board.kpis.totalNeeds).toBe(board.needs.length)
    expect(board.kpis.criticalCount).toBe(board.needs.filter((n) => n.band === "CRITICAL GAP").length)
  })

  it("filterStrategyBoard narrows needs and recomputes KPIs purely", () => {
    const board = buildDataStrategyBoard({ licenses })
    const ta = board.needs[0].ta
    const filtered = filterStrategyBoard(board, { ta })
    expect(filtered.needs.every((n) => n.ta === ta)).toBe(true)
    expect(filtered.kpis.totalNeeds).toBe(filtered.needs.length)
  })
})

describe("dispositions — recorded decisions merged onto the board", () => {
  it("defaults every need's decision to null and decidedCount to 0", () => {
    const board = buildDataStrategyBoard({ licenses })
    expect(board.needs.every((n) => n.decision === null)).toBe(true)
    expect(board.kpis.decidedCount).toBe(0)
  })

  it("stamps a recorded disposition onto the matching need (keyed by ta:useCase)", () => {
    const board0 = buildDataStrategyBoard({ licenses })
    const target = board0.needs[0]
    const key = strategyNeedKey(target.ta, target.useCase)
    const board = buildDataStrategyBoard({
      licenses,
      dispositions: {
        [key]: { action: "reuse-internal", decidedAt: "2026-06-15T00:00:00Z" },
      },
    })
    const decided = board.needs.find((n) => strategyNeedKey(n.ta, n.useCase) === key)!
    expect(decided.decision?.action).toBe("reuse-internal")
    expect(board.kpis.decidedCount).toBe(1)
    // Non-targeted needs stay open.
    expect(board.needs.filter((n) => n.decision !== null)).toHaveLength(1)
  })

  it("filterStrategyBoard recomputes decidedCount from the surviving set", () => {
    const board0 = buildDataStrategyBoard({ licenses })
    const target = board0.needs[0]
    const key = strategyNeedKey(target.ta, target.useCase)
    const board = buildDataStrategyBoard({
      licenses,
      dispositions: { [key]: { action: "defer-watch", decidedAt: "2026-06-15T00:00:00Z" } },
    })
    const filtered = filterStrategyBoard(board, { band: "WATCHLIST" })
    const expectedDecided = filtered.needs.filter((n) => n.decision !== null).length
    expect(filtered.kpis.decidedCount).toBe(expectedDecided)
  })
})

describe("recommendStrategyDisposition — pure read of existing verdicts", () => {
  it("recommends reuse-internal whenever an interception is available", () => {
    const board = buildDataStrategyBoard({ licenses })
    const cv = board.needs.find(
      (n) => n.ta === "cardiovascular" && n.useCase === "rwe-safety"
    )!
    expect(cv.audit?.decision).toBe("intercept")
    expect(recommendStrategyDisposition(cv)).toBe("reuse-internal")
  })

  it("maps each band to its default course of action when no interception exists", () => {
    const board = buildDataStrategyBoard({ licenses })
    for (const need of board.needs) {
      if (need.audit?.decision === "intercept") continue
      const expected =
        need.band === "OPTIMIZE"
          ? "reuse-internal"
          : need.band === "TEMPORAL GAP"
            ? "commission-ffp"
            : need.band === "WATCHLIST"
              ? "defer-watch"
              : "source-externally"
      expect(recommendStrategyDisposition(need)).toBe(expected)
    }
  })
})
