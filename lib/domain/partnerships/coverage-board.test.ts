import { describe, it, expect } from "vitest"
import { buildCoverageBoard } from "@/lib/domain/partnerships/coverage-board"
import { analyzeTaCoverage } from "@/lib/domain/partnerships/ta-coverage"
import { strategyNeedKey } from "@/lib/domain/partnerships/data-strategy-bindings"

describe("buildCoverageBoard — disposition-aware coverage view (no new scoring)", () => {
  it("carries the engine gaps verbatim in UNI-ranked order", () => {
    const report = analyzeTaCoverage()
    const board = buildCoverageBoard()
    expect(board.gaps.map((g) => g.uni)).toEqual(report.gaps.map((g) => g.uni))
    expect(board.gaps.map((g) => `${g.ta}:${g.useCase}`)).toEqual(
      report.gaps.map((g) => `${g.ta}:${g.useCase}`)
    )
  })

  it("passes the three operational feeds through unchanged", () => {
    const report = analyzeTaCoverage()
    const board = buildCoverageBoard()
    expect(board.thresholdFailures).toEqual(report.thresholdFailures)
    expect(board.crossBrand).toEqual(report.crossBrand)
    expect(board.foresight).toEqual(report.foresight)
  })

  it("defaults every gap's decision to null and decidedCount to 0", () => {
    const board = buildCoverageBoard()
    expect(board.gaps.every((g) => g.decision === null)).toBe(true)
    expect(board.kpis.decidedCount).toBe(0)
  })

  it("merges a disposition onto the matching gap by need key", () => {
    const report = analyzeTaCoverage()
    const target = report.gaps[0]
    const key = strategyNeedKey(target.ta, target.useCase)
    const board = buildCoverageBoard({
      dispositions: { [key]: { action: "defer-watch", decidedAt: "2026-06-15T00:00:00Z" } },
    })
    const decided = board.gaps.find((g) => strategyNeedKey(g.ta, g.useCase) === key)!
    expect(decided.decision?.action).toBe("defer-watch")
    expect(board.kpis.decidedCount).toBe(1)
    expect(board.gaps.filter((g) => g.decision !== null)).toHaveLength(1)
  })

  it("derives KPIs purely by counting", () => {
    const board = buildCoverageBoard()
    expect(board.kpis.totalGaps).toBe(board.gaps.length)
    expect(board.kpis.criticalCount).toBe(
      board.gaps.filter((g) => g.band === "CRITICAL GAP").length
    )
    expect(board.kpis.thresholdFailureCount).toBe(board.thresholdFailures.length)
  })
})
