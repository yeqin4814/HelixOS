import { describe, it, expect } from "vitest"
import {
  routeDataCouncilFamily,
  resolvePortfolioDemoScenario,
  classifyPortfolioIntent,
} from "@/lib/agents/data-council/portfolio-demo-scenarios"

describe("routeDataCouncilFamily — deterministic family classifier (C2)", () => {
  it("routes duplicate-spend / reuse / overlap queries to portfolio", () => {
    expect(routeDataCouncilFamily("Are we about to buy duplicate data?")).toBe("portfolio")
    expect(routeDataCouncilFamily("Do we already own a dataset that overlaps this request?")).toBe("portfolio")
    expect(routeDataCouncilFamily("Find reuse opportunities before this $250k purchase")).toBe("portfolio")
    expect(routeDataCouncilFamily("Audit our data portfolio for duplicate spend")).toBe("portfolio")
    expect(routeDataCouncilFamily("Can we reuse an existing license instead of buying?")).toBe("portfolio")
  })

  it("routes vendor / partnership queries to alliance", () => {
    expect(routeDataCouncilFamily("Score the Flatiron partnership readiness")).toBe("alliance")
    expect(routeDataCouncilFamily("Draft co-invest outreach for our top vendor")).toBe("alliance")
    expect(routeDataCouncilFamily("Scan leadership sentiment for Optum")).toBe("alliance")
  })

  it("defaults ambiguous queries to alliance (the original family)", () => {
    expect(routeDataCouncilFamily("hello")).toBe("alliance")
    expect(routeDataCouncilFamily("")).toBe("alliance")
  })

  it("does NOT mis-route legitimate alliance phrasing with bare 'utilization' / 'overlap' (H1 regression)", () => {
    expect(routeDataCouncilFamily("What's the utilization of our Flatiron partnership?")).toBe("alliance")
    expect(routeDataCouncilFamily("Do these two vendors have overlapping coverage?")).toBe("alliance")
    expect(routeDataCouncilFamily("Show me vendor data utilization trends")).toBe("alliance")
  })

  it("routes data-acquisition queries (the audit entry point) to portfolio", () => {
    expect(routeDataCouncilFamily("Should we buy a regional claims dataset?")).toBe("portfolio")
    expect(routeDataCouncilFamily("We want to license an EHR cohort for a launch")).toBe("portfolio")
  })

  it("keeps dispatch and demo-resolution consistent (the demo phrase classifies as portfolio)", () => {
    const demoQuery =
      "We want to buy a regional claims dataset for a cardiovascular launch — patients with CKD comorbidity"
    expect(routeDataCouncilFamily(demoQuery)).toBe("portfolio")
    expect(resolvePortfolioDemoScenario(demoQuery)).not.toBeNull()
  })
})

describe("resolvePortfolioDemoScenario (C2)", () => {
  it("matches the duplicate-spend interception walkthrough and carries a request + cost", () => {
    const demo = resolvePortfolioDemoScenario(
      "We want to buy a regional claims dataset for a cardiovascular launch — patients with CKD comorbidity"
    )
    expect(demo).not.toBeNull()
    expect(demo!.request.estimatedCost).toBeGreaterThan(0)
    expect(demo!.request.fingerprint.conditionCodes.length).toBeGreaterThan(0)
    // The demo ledger should contain a shareable broad EU claims license.
    expect(demo!.licenses.some((l) => l.crossUseRights === "cross-functional")).toBe(true)
  })

  it("returns null for a non-portfolio query", () => {
    expect(resolvePortfolioDemoScenario("Score the Flatiron partnership")).toBeNull()
    expect(resolvePortfolioDemoScenario("")).toBeNull()
  })

  it("returns null for an FFP-family portfolio query (not an audit)", () => {
    expect(resolvePortfolioDemoScenario("Is our oncology data fit for purpose?")).toBeNull()
  })
})

describe("FFP family routing + classifyPortfolioIntent (C3)", () => {
  it("routes fit-for-purpose / data-need queries to the portfolio family", () => {
    expect(routeDataCouncilFamily("Is our oncology data fit for purpose?")).toBe("portfolio")
    expect(routeDataCouncilFamily("I need oncology data for a synthetic control arm")).toBe("portfolio")
    expect(routeDataCouncilFamily("Is our cardiovascular data good enough for RWE safety?")).toBe("portfolio")
  })

  it("keeps vendor / partnership queries on the alliance family", () => {
    expect(routeDataCouncilFamily("Score the oncology vendor partnership readiness")).toBe("alliance")
    expect(routeDataCouncilFamily("Draft outreach to our top immunology vendor")).toBe("alliance")
  })

  it("does NOT misroute vendor-fit / inventory phrasing into the FFP family (C3 routing guard)", () => {
    expect(routeDataCouncilFamily("Is Flatiron a good fit for our oncology partnership?")).toBe("alliance")
    expect(routeDataCouncilFamily("Which vendors have the best oncology claims data?")).toBe("alliance")
  })

  it("classifies the portfolio sub-intent: audit vs ffp vs unknown", () => {
    expect(classifyPortfolioIntent("Are we about to buy duplicate data?")).toBe("audit")
    expect(classifyPortfolioIntent("We want to buy a regional claims dataset")).toBe("audit")
    expect(classifyPortfolioIntent("Is our oncology data fit for purpose?")).toBe("ffp")
    expect(classifyPortfolioIntent("I need oncology data")).toBe("ffp")
    expect(classifyPortfolioIntent("hello there")).toBe("unknown")
  })
})

describe("TA-coverage family routing + sub-intent (C4)", () => {
  it("routes portfolio-wide gap / unmet-need queries to the portfolio family", () => {
    expect(routeDataCouncilFamily("Where are our biggest data gaps?")).toBe("portfolio")
    expect(routeDataCouncilFamily("Show me the unmet need index across the portfolio")).toBe("portfolio")
    expect(routeDataCouncilFamily("Which therapeutic areas should we prioritize for data sourcing?")).toBe("portfolio")
  })

  it("classifies the TA sub-intent and keeps it distinct from audit/ffp", () => {
    expect(classifyPortfolioIntent("Where are our biggest data gaps?")).toBe("ta")
    expect(classifyPortfolioIntent("Rank our unmet data needs")).toBe("ta")
    expect(classifyPortfolioIntent("Show the coverage gap board")).toBe("ta")
    // Audit + FFP still win their own queries.
    expect(classifyPortfolioIntent("Are we about to buy duplicate data?")).toBe("audit")
    expect(classifyPortfolioIntent("Is our oncology data fit for purpose?")).toBe("ffp")
  })

  it("does not misroute a single-TA fitness question into the TA-coverage agent", () => {
    expect(classifyPortfolioIntent("Is our oncology data good enough for a synthetic control arm?")).toBe("ffp")
  })
})


