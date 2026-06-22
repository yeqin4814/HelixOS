import { describe, it, expect } from "vitest"
import {
  familyForTool,
  DATA_COUNCIL_TOOL_IDS,
  dataCouncilIntentRouteSchema,
} from "@/lib/agents/data-council/intent-router"

describe("data-council intent-router helpers", () => {
  it("maps each tool to its orchestrator family", () => {
    expect(familyForTool("agent")).toBe("agent")
    expect(familyForTool("board")).toBe("alliance")
    expect(familyForTool("funnel")).toBe("alliance")
    expect(familyForTool("value")).toBe("alliance")
    expect(familyForTool("advisory")).toBe("alliance")
    expect(familyForTool("portfolio")).toBe("portfolio")
    expect(familyForTool("ffp")).toBe("portfolio")
    expect(familyForTool("coverage")).toBe("portfolio")
    expect(familyForTool("roi")).toBe("portfolio")
  })

  it("exposes the closed set of tool ids", () => {
    expect(DATA_COUNCIL_TOOL_IDS).toEqual([
      "board",
      "funnel",
      "value",
      "advisory",
      "portfolio",
      "ffp",
      "coverage",
      "roi",
      "strategy",
      "heatmap",
      "agent",
    ])
  })

  it("accepts a valid route and rejects an invented tool id", () => {
    const ok = dataCouncilIntentRouteSchema.safeParse({
      tool: "board",
      confidence: 0.9,
      rationale: "user asked to open the leaderboard",
    })
    expect(ok.success).toBe(true)

    const bad = dataCouncilIntentRouteSchema.safeParse({
      tool: "nonsense", // not a Data Council tool id
      confidence: 0.9,
      rationale: "invented",
    })
    expect(bad.success).toBe(false)
  })

  it("rejects out-of-range confidence", () => {
    const bad = dataCouncilIntentRouteSchema.safeParse({
      tool: "agent",
      confidence: 1.5,
      rationale: "too confident",
    })
    expect(bad.success).toBe(false)
  })
})
