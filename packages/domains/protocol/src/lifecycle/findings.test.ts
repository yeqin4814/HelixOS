import { describe, it, expect } from "vitest"
import { countCriticalFindings } from "@helix/protocol"

describe("countCriticalFindings", () => {
  it("counts findings whose severity prefix is Critical (case-insensitive)", () => {
    const findings = [
      "Critical — Primary endpoint lacks a censoring rule.",
      "High — Stratification omits PD-L1.",
      "critical: re-identification risk in tokenization.",
      "Medium — assumption source undocumented.",
    ]
    expect(countCriticalFindings(findings)).toBe(2)
  })

  it("returns 0 when no critical findings", () => {
    expect(countCriticalFindings(["High — x", "Medium — y"])).toBe(0)
  })

  it("returns 0 for an empty list", () => {
    expect(countCriticalFindings([])).toBe(0)
  })

  it("does not match 'critical' mid-sentence (only the severity prefix)", () => {
    expect(countCriticalFindings(["High — this is a critical pathway concern"])).toBe(0)
  })
})
