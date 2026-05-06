/**
 * Safety Wave 3 — workspace logic tests
 *
 * Tests cover pure logic utilities (types.ts) that underpin the workspace UI.
 * DOM rendering is not tested here (vitest environment: node).
 */

import { describe, it, expect } from "vitest"
import {
  computePipelineCounts,
  filterSignals,
  buildAiAssessmentStub,
  PIPELINE_STAGES,
  type SafetySignalDisplay,
} from "../../components/features/safety/types"

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------
const makeSignal = (
  id: string,
  state: SafetySignalDisplay["state"],
  overrides: Partial<SafetySignalDisplay> = {},
): SafetySignalDisplay => ({
  id,
  product: "TestDrug",
  event: "TestEvent",
  state,
  assignee: "Dr. Test",
  sourceVersion: "FAERS-2026-Q2-v1",
  sourcePeriod: "2026 Q2",
  priority: "high",
  disproportionalityLabel: "ROR",
  disproportionalityValue: "2.76",
  literatureCount: 2,
  lastRefresh: "1h ago",
  summary: "Test signal summary",
  evidence: [],
  timeline: [],
  ...overrides,
})

const signals: SafetySignalDisplay[] = [
  makeSignal("SIG-001", "candidate"),
  makeSignal("SIG-002", "candidate"),
  makeSignal("SIG-003", "in_review"),
  makeSignal("SIG-004", "monitor"),
  makeSignal("SIG-005", "confirmed"),
  makeSignal("SIG-006", "closed"),
]

// ---------------------------------------------------------------------------
// Pipeline funnel
// ---------------------------------------------------------------------------
describe("computePipelineCounts", () => {
  it("returns a count entry for every pipeline stage", () => {
    const counts = computePipelineCounts(signals)
    expect(counts).toHaveLength(PIPELINE_STAGES.length)
    const statesWithCounts = counts.map((c) => c.state)
    for (const stage of PIPELINE_STAGES) {
      expect(statesWithCounts).toContain(stage.state)
    }
  })

  it("counts signals accurately per state", () => {
    const counts = computePipelineCounts(signals)
    const byState = Object.fromEntries(counts.map((c) => [c.state, c.count]))
    expect(byState["candidate"]).toBe(2)
    expect(byState["in_review"]).toBe(1)
    expect(byState["monitor"]).toBe(1)
    expect(byState["confirmed"]).toBe(1)
    expect(byState["closed"]).toBe(1)
  })

  it("returns zero counts for stages with no signals", () => {
    const counts = computePipelineCounts([makeSignal("SIG-X", "candidate")])
    const inReviewCount = counts.find((c) => c.state === "in_review")?.count
    expect(inReviewCount).toBe(0)
  })
})

// ---------------------------------------------------------------------------
// Signal filtering
// ---------------------------------------------------------------------------
describe("filterSignals", () => {
  it("returns all signals when stateFilter is undefined", () => {
    expect(filterSignals(signals, undefined)).toHaveLength(signals.length)
  })

  it("filters to only signals matching the given state", () => {
    const result = filterSignals(signals, "candidate")
    expect(result).toHaveLength(2)
    for (const s of result) expect(s.state).toBe("candidate")
  })

  it("returns empty array when no signals match", () => {
    const empty = [makeSignal("SIG-Z", "closed")]
    expect(filterSignals(empty, "confirmed")).toHaveLength(0)
  })
})

// ---------------------------------------------------------------------------
// AI assessment stub
// ---------------------------------------------------------------------------
describe("buildAiAssessmentStub", () => {
  const signal = makeSignal("SIG-010", "candidate", {
    disproportionalityLabel: "PRR",
    disproportionalityValue: "3.42",
    product: "Helixonib",
    event: "Interstitial Lung Disease",
    ruleBreakdown: {
      ruleName: "PRR threshold rule",
      metric: "PRR",
      observedValue: "3.42",
      threshold: "2.5",
    },
  })

  it("produces non-empty assessment text", () => {
    const { text } = buildAiAssessmentStub(signal)
    expect(text.length).toBeGreaterThan(50)
  })

  it("includes product and event in the text", () => {
    const { text } = buildAiAssessmentStub(signal)
    expect(text).toContain("Helixonib")
    expect(text).toContain("Interstitial Lung Disease")
  })

  it("returns 3 citations covering faers_case, detection_rule, and import_batch", () => {
    const { citations } = buildAiAssessmentStub(signal)
    expect(citations).toHaveLength(3)
    const sourceTypes = citations.map((c) => c.sourceType)
    expect(sourceTypes).toContain("faers_case")
    expect(sourceTypes).toContain("detection_rule")
    expect(sourceTypes).toContain("import_batch")
  })

  it("text includes [1] [2] [3] citation markers", () => {
    const { text } = buildAiAssessmentStub(signal)
    expect(text).toContain("[1]")
    expect(text).toContain("[2]")
    expect(text).toContain("[3]")
  })

  it("includes threshold from rule breakdown when available", () => {
    const { text } = buildAiAssessmentStub(signal)
    expect(text).toContain("2.5")
  })
})

// ---------------------------------------------------------------------------
// Pipeline stage labels
// ---------------------------------------------------------------------------
describe("PIPELINE_STAGES", () => {
  it("defines 5 stages in order: detected → review → monitor → validated → closed", () => {
    const states = PIPELINE_STAGES.map((s) => s.state)
    expect(states).toEqual(["candidate", "in_review", "monitor", "confirmed", "closed"])
  })

  it("has human-readable labels for each stage", () => {
    const labels = PIPELINE_STAGES.map((s) => s.label)
    expect(labels).toContain("Detected")
    expect(labels).toContain("Under Review")
    expect(labels).toContain("Validated")
  })
})
