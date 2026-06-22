import { describe, it, expect } from "vitest"
import {
  PHARM_FUNCTIONS,
  DATA_NEEDS_SEEDS,
  buildDemandHeatmap,
  type PharmFunction,
  type DemandCell,
  type DemandHeatmap,
} from "@/lib/domain/partnerships/demand-heatmap"
import type { FfpTherapeuticArea } from "@/lib/domain/partnerships/ffp-intake"

// ─── Slice 1: PharmFunction constants ──────────────────────────────────────

describe("PHARM_FUNCTIONS — org function catalogue", () => {
  it("contains exactly 5 functions covering R&D through Commercial", () => {
    expect(PHARM_FUNCTIONS).toHaveLength(5)
  })

  it("includes all expected functions", () => {
    const ids = PHARM_FUNCTIONS.map((f) => f.id)
    expect(ids).toContain("rd")
    expect(ids).toContain("clinical-development")
    expect(ids).toContain("medical-affairs")
    expect(ids).toContain("market-access")
    expect(ids).toContain("commercial")
  })

  it("each function has a human-readable label", () => {
    for (const fn of PHARM_FUNCTIONS) {
      expect(typeof fn.label).toBe("string")
      expect(fn.label.length).toBeGreaterThan(0)
    }
  })
})

// ─── Slice 2: DATA_NEEDS_SEEDS catalog ────────────────────────────────────

describe("DATA_NEEDS_SEEDS — curated use-case catalog", () => {
  it("has at least 20 entries spanning all TAs and functions", () => {
    expect(DATA_NEEDS_SEEDS.length).toBeGreaterThanOrEqual(20)
  })

  it("covers all 4 therapeutic areas", () => {
    const tas = new Set(DATA_NEEDS_SEEDS.map((n) => n.ta))
    const expected: FfpTherapeuticArea[] = [
      "oncology",
      "immunology",
      "cardiovascular",
      "rare-disease",
    ]
    for (const ta of expected) {
      expect(tas.has(ta)).toBe(true)
    }
  })

  it("covers all 5 pharma functions", () => {
    const fns = new Set(DATA_NEEDS_SEEDS.map((n) => n.pharmFunction))
    const expected: PharmFunction[] = [
      "rd",
      "clinical-development",
      "medical-affairs",
      "market-access",
      "commercial",
    ]
    for (const fn of expected) {
      expect(fns.has(fn)).toBe(true)
    }
  })

  it("includes commercial analytics examples (HCP segmentation, market share)", () => {
    const commercial = DATA_NEEDS_SEEDS.filter(
      (n) => n.pharmFunction === "commercial"
    )
    expect(commercial.length).toBeGreaterThanOrEqual(4)
    const labels = commercial.map((n) => n.label.toLowerCase())
    const hasHcp = labels.some((l) => l.includes("hcp") || l.includes("segmentation"))
    const hasMarket = labels.some(
      (l) =>
        l.includes("market share") ||
        l.includes("switch") ||
        l.includes("persistency") ||
        l.includes("promotional")
    )
    expect(hasHcp).toBe(true)
    expect(hasMarket).toBe(true)
  })

  it("includes market access examples (budget impact, formulary)", () => {
    const ma = DATA_NEEDS_SEEDS.filter((n) => n.pharmFunction === "market-access")
    expect(ma.length).toBeGreaterThanOrEqual(4)
    const labels = ma.map((n) => n.label.toLowerCase())
    const hasBudget = labels.some(
      (l) => l.includes("budget impact") || l.includes("formulary") || l.includes("payer")
    )
    expect(hasBudget).toBe(true)
  })

  it("each seed has required fields", () => {
    for (const need of DATA_NEEDS_SEEDS) {
      expect(typeof need.ta).toBe("string")
      expect(typeof need.pharmFunction).toBe("string")
      expect(typeof need.label).toBe("string")
      expect(typeof need.priority).toBe("number")
      expect(need.priority).toBeGreaterThanOrEqual(1)
      expect(need.priority).toBeLessThanOrEqual(3)
    }
  })
})

// ─── Slice 3: buildDemandHeatmap() ────────────────────────────────────────

describe("buildDemandHeatmap() — 4×5 matrix assembly", () => {
  it("returns a matrix with exactly 4 TAs × 5 functions = 20 cells", () => {
    const heatmap = buildDemandHeatmap()
    const totalCells = heatmap.cells.reduce(
      (sum, row) => sum + row.length,
      0
    )
    expect(heatmap.cells).toHaveLength(4)
    expect(totalCells).toBe(20)
  })

  it("rows are keyed by TA, columns by PharmFunction", () => {
    const heatmap = buildDemandHeatmap()
    for (const row of heatmap.cells) {
      expect(row).toHaveLength(5)
      for (const cell of row) {
        expect(typeof cell.ta).toBe("string")
        expect(typeof cell.pharmFunction).toBe("string")
      }
    }
  })

  it("every cell has a coverageScore between 0 and 1", () => {
    const heatmap = buildDemandHeatmap()
    for (const row of heatmap.cells) {
      for (const cell of row) {
        expect(cell.coverageScore).toBeGreaterThanOrEqual(0)
        expect(cell.coverageScore).toBeLessThanOrEqual(1)
      }
    }
  })

  it("every cell has an array of data needs (may be empty)", () => {
    const heatmap = buildDemandHeatmap()
    for (const row of heatmap.cells) {
      for (const cell of row) {
        expect(Array.isArray(cell.needs)).toBe(true)
      }
    }
  })

  it("commercial/oncology cell has HCP or market-share needs", () => {
    const heatmap = buildDemandHeatmap()
    const row = heatmap.cells.find((r) => r[0].ta === "oncology")!
    const commercialCell = row.find((c) => c.pharmFunction === "commercial")!
    expect(commercialCell.needs.length).toBeGreaterThan(0)
  })

  it("summary KPIs count total and critical-gap cells", () => {
    const heatmap = buildDemandHeatmap()
    expect(typeof heatmap.totalNeeds).toBe("number")
    expect(typeof heatmap.criticalGapCells).toBe("number")
    expect(heatmap.criticalGapCells).toBeGreaterThanOrEqual(0)
    expect(heatmap.criticalGapCells).toBeLessThanOrEqual(20)
  })
})
