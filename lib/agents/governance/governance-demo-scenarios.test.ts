import { describe, it, expect } from "vitest"
import { resolveGovernanceDemoScenario } from "@/lib/agents/governance/governance-demo-scenarios"

describe("resolveGovernanceDemoScenario", () => {
  it("matches the canonical daily governance-awareness query", () => {
    const demo = resolveGovernanceDemoScenario(
      "what are the top governance issues I should be aware of?"
    )
    expect(demo).not.toBeNull()
    expect(demo!.summary.length).toBeGreaterThan(0)
    expect(demo!.actions.length).toBeGreaterThan(0)
  })

  it("matches governance triage phrasing variants", () => {
    expect(
      resolveGovernanceDemoScenario("which governance risks should I prioritize today?")
    ).not.toBeNull()
    expect(
      resolveGovernanceDemoScenario("what are the biggest policy violations right now")
    ).not.toBeNull()
    expect(
      resolveGovernanceDemoScenario("top compliance gaps I need to know about")
    ).not.toBeNull()
  })

  it("does NOT match the existing governance suggestion queries (guards error paths)", () => {
    expect(
      resolveGovernanceDemoScenario("Assess policy drift risk for current access approvals")
    ).toBeNull()
    expect(
      resolveGovernanceDemoScenario("Detect SoD and privileged access violations")
    ).toBeNull()
    expect(
      resolveGovernanceDemoScenario("Generate audit-ready governance report")
    ).toBeNull()
  })

  it("returns null for an empty query", () => {
    expect(resolveGovernanceDemoScenario("")).toBeNull()
    expect(resolveGovernanceDemoScenario("   ")).toBeNull()
  })

  it("is case- and whitespace-insensitive", () => {
    expect(
      resolveGovernanceDemoScenario("   TOP GOVERNANCE ISSUES TO BE AWARE OF   ")
    ).not.toBeNull()
  })
})
