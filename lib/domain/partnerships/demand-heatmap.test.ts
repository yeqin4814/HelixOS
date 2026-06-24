import { describe, it, expect } from "vitest"
import {
  PHARM_FUNCTIONS,
  NOVARTIS_THERAPEUTIC_AREAS,
  DATA_NEEDS_SEEDS,
  buildDemandHeatmap,
  type PharmFunction,
  type DemandCell,
  type DemandHeatmap,
  type NovartisTherapeuticArea,
} from "@/lib/domain/partnerships/demand-heatmap"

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

  it("covers all 5 Novartis therapeutic areas", () => {
    const tas = new Set(DATA_NEEDS_SEEDS.map((n) => n.ta))
    const expected: NovartisTherapeuticArea[] = [
      "cardiovascular",
      "immunology",
      "neuroscience",
      "oncology",
      "ophthalmology",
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

describe("buildDemandHeatmap() — 5×5 matrix assembly (swapped layout: Functions × TAs)", () => {
  it("returns a matrix with exactly 5 functions (rows) × 5 TAs (columns) = 25 cells", () => {
    const heatmap = buildDemandHeatmap()
    const totalCells = heatmap.cells.reduce(
      (sum, row) => sum + row.length,
      0
    )
    expect(heatmap.cells).toHaveLength(5)
    expect(totalCells).toBe(25)
  })

  it("rows correspond to PharmFunctions, columns correspond to TAs", () => {
    const heatmap = buildDemandHeatmap()
    for (let fnIdx = 0; fnIdx < heatmap.cells.length; fnIdx++) {
      const row = heatmap.cells[fnIdx]
      const expectedFn = PHARM_FUNCTIONS[fnIdx].id
      expect(row).toHaveLength(5)
      for (let taIdx = 0; taIdx < row.length; taIdx++) {
        const cell = row[taIdx]
        const expectedTa = NOVARTIS_THERAPEUTIC_AREAS[taIdx]
        expect(cell.pharmFunction).toBe(expectedFn)
        expect(cell.ta).toBe(expectedTa)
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

  it("commercial/oncology cell has specialist segmentation or market share needs", () => {
    const heatmap = buildDemandHeatmap()
    // Find commercial function row (index 4: rd, clinical-dev, medical-affairs, market-access, commercial)
    const commercialRow = heatmap.cells[4]
    // Find oncology column (index 3: cardiovascular, immunology, neuroscience, oncology, ophthalmology)
    const oncologyCell = commercialRow[3]
    expect(oncologyCell.ta).toBe("oncology")
    expect(oncologyCell.pharmFunction).toBe("commercial")
    expect(oncologyCell.needs.length).toBeGreaterThan(0)
    const labels = oncologyCell.needs.map((n) => n.label.toLowerCase())
    const hasSpecialist = labels.some((l) => l.includes("segmentation") || l.includes("oncologist") || l.includes("market share"))
    expect(hasSpecialist).toBe(true)
  })

  it("summary KPIs count total and critical-gap cells", () => {
    const heatmap = buildDemandHeatmap()
    expect(typeof heatmap.totalNeeds).toBe("number")
    expect(typeof heatmap.criticalGapCells).toBe("number")
    expect(heatmap.criticalGapCells).toBeGreaterThanOrEqual(0)
    expect(heatmap.criticalGapCells).toBeLessThanOrEqual(25)
  })
})
