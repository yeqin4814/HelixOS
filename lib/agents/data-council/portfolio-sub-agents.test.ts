import { describe, it, expect } from "vitest"
import {
  PORTFOLIO_SUB_AGENTS,
  PORTFOLIO_TOOL_IDS,
  classifyPortfolioIntent,
  isPortfolioQuery,
} from "@/lib/agents/data-council/portfolio-sub-agents"
import { DATA_COUNCIL_TOOL_IDS, familyForTool } from "@/lib/agents/data-council/intent-router"

describe("portfolio sub-agent registry (M1)", () => {
  it("registers the portfolio surfaces in precedence order", () => {
    expect(PORTFOLIO_TOOL_IDS).toEqual(["portfolio", "ffp", "coverage", "roi", "strategy", "heatmap"])
    // audit > ffp > ta > strategy is the streaming precedence (roi + heatmap are view-only).
    expect(PORTFOLIO_SUB_AGENTS.map((s) => s.intent)).toEqual([
      "audit",
      "ffp",
      "ta",
      null,
      "strategy",
      null,
    ])
  })

  it("derives the classifier from the registry (audit > ffp > ta precedence)", () => {
    expect(classifyPortfolioIntent("Are we about to buy duplicate data?")).toBe("audit")
    expect(classifyPortfolioIntent("Is our oncology data fit for purpose?")).toBe("ffp")
    expect(classifyPortfolioIntent("Where are our biggest data gaps?")).toBe("ta")
    expect(classifyPortfolioIntent("open the data strategy board")).toBe("strategy")
    expect(classifyPortfolioIntent("hello there")).toBe("unknown")
  })

  it("isPortfolioQuery is true iff some sub-agent pattern matches", () => {
    expect(isPortfolioQuery("rank our unmet data needs")).toBe(true)
    expect(isPortfolioQuery("score the Flatiron partnership")).toBe(false)
    expect(isPortfolioQuery("")).toBe(false)
  })

  it("every registered portfolio tool id is in the LLM-router enum and maps to the portfolio family", () => {
    for (const id of PORTFOLIO_TOOL_IDS) {
      expect(DATA_COUNCIL_TOOL_IDS).toContain(id)
      expect(familyForTool(id)).toBe("portfolio")
    }
  })

  it("the view-only sub-agent (roi) has no streaming intent and no patterns", () => {
    const roi = PORTFOLIO_SUB_AGENTS.find((s) => s.toolId === "roi")
    expect(roi?.intent).toBeNull()
    expect(roi?.patterns).toHaveLength(0)
  })

  it("the strategy sub-agent is a streaming surface (intent + patterns)", () => {
    const strategy = PORTFOLIO_SUB_AGENTS.find((s) => s.toolId === "strategy")
    expect(strategy?.intent).toBe("strategy")
    expect(strategy?.patterns.length).toBeGreaterThan(0)
    expect(isPortfolioQuery("open the data strategy board")).toBe(true)
  })
})
