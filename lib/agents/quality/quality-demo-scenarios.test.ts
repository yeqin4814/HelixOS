import { describe, it, expect } from "vitest"
import { resolveQualityDemoScenario } from "@/lib/agents/quality/quality-demo-scenarios"

describe("resolveQualityDemoScenario", () => {
  it("matches the canonical daily-triage launcher query", () => {
    const demo = resolveQualityDemoScenario(
      "what are the top quality issues I should address today?"
    )
    expect(demo).not.toBeNull()
    expect(demo!.findings.length).toBeGreaterThan(0)
    expect(demo!.recommendation.length).toBeGreaterThan(0)
    // Below the 80 pass floor — a triage answer should read as "needs attention".
    expect(demo!.score).toBeLessThan(80)
    expect(demo!.score).toBeGreaterThan(0)
  })

  it("matches triage phrasing variants", () => {
    expect(
      resolveQualityDemoScenario("Which problems should I prioritize today?")
    ).not.toBeNull()
    expect(
      resolveQualityDemoScenario("show me the biggest data quality risks right now")
    ).not.toBeNull()
    expect(
      resolveQualityDemoScenario("what should I work on today to fix quality")
    ).not.toBeNull()
  })

  it("does NOT match unrelated quality queries (guards the orchestrator error paths)", () => {
    expect(resolveQualityDemoScenario("audit the claims dataset")).toBeNull()
    expect(
      resolveQualityDemoScenario("measure intrinsic quality for the oncology EHR dataset")
    ).toBeNull()
  })

  it("returns null for an empty query", () => {
    expect(resolveQualityDemoScenario("")).toBeNull()
    expect(resolveQualityDemoScenario("   ")).toBeNull()
  })

  it("is case- and whitespace-insensitive", () => {
    const demo = resolveQualityDemoScenario(
      "   TOP QUALITY ISSUES TO ADDRESS TODAY   "
    )
    expect(demo).not.toBeNull()
  })
})
