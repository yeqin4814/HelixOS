import { describe, it, expect } from "vitest"
import {
  PortfolioStrategyOrchestrator,
  type PortfolioLedgerLoader,
} from "@/lib/agents/data-council/portfolio-orchestrator"
import type { DataCouncilStreamEvent } from "@/lib/agents/data-council/stream-contract"
import type { LicenseRecord } from "@/lib/domain/partnerships/portfolio-auditor"

const noopSleep = async () => {}

function collect() {
  const events: DataCouncilStreamEvent[] = []
  return { events, onEvent: (e: DataCouncilStreamEvent) => events.push(e) }
}

const broadShareable: LicenseRecord = {
  assetFqn: "HelixMarketplace.Market_Access_Analytics",
  vendorFqn: "Vendor.IQVIA",
  utilization: 0.18,
  crossUseRights: "cross-functional",
  costCenter: "COMM-MKT-EU",
  fingerprint: {
    patientCount: 2_000_000,
    longitudinalDepthMonths: 84,
    conditionCodes: ["I25", "N18", "I10", "E11", "J44"],
    modalities: ["claims", "ehr"],
  },
}

describe("PortfolioStrategyOrchestrator.processStream (C2)", () => {
  it("streams the full phase sequence then a complete event for the demo interception", async () => {
    // Loader should NOT be called on the demo fast-path (scenario carries its ledger).
    let loaderCalled = false
    const loader: PortfolioLedgerLoader = async () => {
      loaderCalled = true
      return []
    }
    const orchestrator = new PortfolioStrategyOrchestrator({ loader, sleep: noopSleep })
    const { events, onEvent } = collect()

    await orchestrator.processStream(
      {
        query: "We want to buy a regional claims dataset for a cardiovascular launch with CKD comorbidity",
        threadId: "t1",
        userId: "u1",
      },
      onEvent
    )

    const phases = events.filter((e) => e.type === "phase").map((e) => (e as any).phase)
    expect(phases[0]).toBe("intake")
    expect(phases[phases.length - 1]).toBe("complete")

    const complete = events.find((e) => e.type === "complete")
    expect(complete).toBeDefined()
    if (complete?.type === "complete") {
      expect(complete.output.assessment.intent).toBe("portfolio_audit")
      // The demo interception must narrate a reuse / savings outcome.
      expect(complete.output.assessment.response).toMatch(/reuse|intercept|\$250|saved/i)
    }
    expect(loaderCalled).toBe(false)
  })

  it("audits a live (non-demo) request via the injected ledger loader and intercepts", async () => {
    const loader: PortfolioLedgerLoader = async () => [broadShareable]
    const orchestrator = new PortfolioStrategyOrchestrator({ loader, sleep: noopSleep })
    const { events, onEvent } = collect()

    await orchestrator.processStream(
      {
        query: "audit overlap before procurement",
        threadId: "t2",
        userId: "u2",
        request: {
          label: "CV + CKD claims",
          estimatedCost: 250_000,
          fingerprint: {
            patientCount: 50_000,
            longitudinalDepthMonths: 36,
            conditionCodes: ["I25", "N18"],
            modalities: ["claims"],
          },
        },
      },
      onEvent
    )

    const complete = events.find((e) => e.type === "complete")
    expect(complete).toBeDefined()
    if (complete?.type === "complete") {
      expect(complete.output.assessment.intent).toBe("portfolio_audit")
      expect(complete.output.assessment.response).toMatch(/reuse|intercept/i)
    }
  })

  it("surfaces an error when no demo matches and no request is provided", async () => {
    const loader: PortfolioLedgerLoader = async () => [broadShareable]
    const orchestrator = new PortfolioStrategyOrchestrator({ loader, sleep: noopSleep })
    const { events, onEvent } = collect()

    await orchestrator.processStream(
      { query: "tell me something", threadId: "t3", userId: "u3" },
      onEvent
    )

    const error = events.find((e) => e.type === "error")
    expect(error).toBeDefined()
    expect(events.find((e) => e.type === "complete")).toBeUndefined()
  })

  it("proceeds (no savings narrative) when the ledger has no shareable match", async () => {
    const unrelated: LicenseRecord = {
      ...broadShareable,
      assetFqn: "Asset.Unrelated",
      fingerprint: {
        patientCount: 1000,
        longitudinalDepthMonths: 12,
        conditionCodes: ["C50"],
        modalities: ["genomic"],
      },
    }
    const loader: PortfolioLedgerLoader = async () => [unrelated]
    const orchestrator = new PortfolioStrategyOrchestrator({ loader, sleep: noopSleep })
    const { events, onEvent } = collect()

    await orchestrator.processStream(
      {
        query: "audit before procurement",
        threadId: "t4",
        userId: "u4",
        request: {
          label: "CV + CKD claims",
          estimatedCost: 250_000,
          fingerprint: {
            patientCount: 50_000,
            longitudinalDepthMonths: 36,
            conditionCodes: ["I25", "N18"],
            modalities: ["claims"],
          },
        },
      },
      onEvent
    )

    const complete = events.find((e) => e.type === "complete")
    expect(complete).toBeDefined()
    if (complete?.type === "complete") {
      expect(complete.output.assessment.response).toMatch(/proceed|external procurement|justified/i)
    }
  })
})

describe("PortfolioStrategyOrchestrator — FFP intake path (C3)", () => {
  it("streams an FFP gap and delegates the verdict to quality for a fit query", async () => {
    const orchestrator = new PortfolioStrategyOrchestrator({ sleep: noopSleep })
    const { events, onEvent } = collect()

    await orchestrator.processStream(
      {
        query: "Is our oncology data fit for purpose for a synthetic control arm?",
        threadId: "f1",
        userId: "u1",
      },
      onEvent
    )

    const phases = events.filter((e) => e.type === "phase").map((e) => (e as any).phase)
    expect(phases[0]).toBe("intake")
    expect(phases[phases.length - 1]).toBe("complete")

    const complete = events.find((e) => e.type === "complete")
    expect(complete).toBeDefined()
    if (complete?.type === "complete") {
      expect(complete.output.assessment.intent).toBe("ffp_intake")
      // Narrative must reflect quality's verdict + the gap driver.
      expect(complete.output.assessment.response).toMatch(/UNFIT|longitudinal|gap/i)
    }
  })

  it("asks for clarification (no error) when the fit query lacks a therapeutic area", async () => {
    const orchestrator = new PortfolioStrategyOrchestrator({ sleep: noopSleep })
    const { events, onEvent } = collect()

    await orchestrator.processStream(
      { query: "run a fit-for-purpose check please", threadId: "f2", userId: "u2" },
      onEvent
    )

    const complete = events.find((e) => e.type === "complete")
    expect(complete).toBeDefined()
    if (complete?.type === "complete") {
      expect(complete.output.assessment.intent).toBe("ffp_intake")
      expect(complete.output.assessment.response).toMatch(/therapeutic area|oncology|immunology/i)
    }
    expect(events.find((e) => e.type === "error")).toBeUndefined()
  })

  it("narrates a passing verdict for a strong asset", async () => {
    const orchestrator = new PortfolioStrategyOrchestrator({ sleep: noopSleep })
    const { events, onEvent } = collect()

    await orchestrator.processStream(
      { query: "Is our cardiovascular data good enough for RWE safety?", threadId: "f3", userId: "u3" },
      onEvent
    )

    const complete = events.find((e) => e.type === "complete")
    expect(complete).toBeDefined()
    if (complete?.type === "complete") {
      expect(complete.output.assessment.intent).toBe("ffp_intake")
      expect(complete.output.assessment.response).toMatch(/FIT|CONDITIONAL|passes|strong/i)
    }
  })

  it("never narrates 'passes the bar' for an UNFIT verdict (verdict-presentation guard)", async () => {
    const orchestrator = new PortfolioStrategyOrchestrator({ sleep: noopSleep })
    const { events, onEvent } = collect()

    await orchestrator.processStream(
      { query: "rare disease natural history data fit", threadId: "f4", userId: "u4" },
      onEvent
    )

    const complete = events.find((e) => e.type === "complete")
    expect(complete).toBeDefined()
    if (complete?.type === "complete") {
      const text = complete.output.assessment.response
      expect(text).toMatch(/UNFIT/)
      expect(text).not.toMatch(/passes the bar/i)
    }
  })
})

describe("PortfolioStrategyOrchestrator — TA coverage path (C4)", () => {
  it("streams the ranked unmet-need board for a portfolio-gap query", async () => {
    const orchestrator = new PortfolioStrategyOrchestrator({ sleep: noopSleep })
    const { events, onEvent } = collect()

    await orchestrator.processStream(
      { query: "Where are our biggest data gaps across the portfolio?", threadId: "ta1", userId: "u1" },
      onEvent
    )

    const phases = events.filter((e) => e.type === "phase").map((e) => (e as any).phase)
    expect(phases[0]).toBe("intake")
    expect(phases[phases.length - 1]).toBe("complete")

    // H2: a portfolio run must NOT narrate alliance vendor-partnership phases.
    const labels = events
      .filter((e) => e.type === "phase")
      .map((e) => (e as any).label as string)
    expect(labels.join(" ")).not.toMatch(/vendor/i)
    expect(labels.join(" ")).not.toMatch(/alliance/i)

    const complete = events.find((e) => e.type === "complete")
    expect(complete).toBeDefined()
    if (complete?.type === "complete") {
      expect(complete.output.assessment.intent).toBe("ta_coverage")
      // The narrative must surface the top critical gap and the UNI ranking.
      expect(complete.output.assessment.response).toMatch(/CRITICAL GAP/i)
      expect(complete.output.assessment.response).toMatch(/oncology/i)
      expect(complete.output.assessment.response).toMatch(/UNI/i)
    }
  })
})

describe("PortfolioStrategyOrchestrator — Data Strategy path (streaming, live ledger)", () => {
  it("streams the fused board against the INJECTED ledger and completes with data_strategy intent", async () => {
    let loaderCalled = false
    // The IQVIA-like broad cross-functional license overlaps the CV binding
    // (I25/I10 claims) so the board's CV need intercepts against the live ledger.
    const loader: PortfolioLedgerLoader = async () => {
      loaderCalled = true
      return [broadShareable]
    }
    const orchestrator = new PortfolioStrategyOrchestrator({ loader, sleep: noopSleep })
    const { events, onEvent } = collect()

    await orchestrator.processStream(
      { query: "open the data strategy board", threadId: "s1", userId: "u1" },
      onEvent
    )

    const phases = events.filter((e) => e.type === "phase").map((e) => (e as any).phase)
    expect(phases[0]).toBe("intake")
    expect(phases[phases.length - 1]).toBe("complete")

    // Portfolio family copy, never alliance vendor phrasing.
    const labels = events
      .filter((e) => e.type === "phase")
      .map((e) => (e as any).label as string)
      .join(" ")
    expect(labels).not.toMatch(/vendor|alliance/i)

    const complete = events.find((e) => e.type === "complete")
    expect(complete).toBeDefined()
    if (complete?.type === "complete") {
      expect(complete.output.assessment.intent).toBe("data_strategy")
      // The narrative renders the fused board KPIs + the top unmet need.
      expect(complete.output.assessment.response).toMatch(/unmet need|data strategy|UNI/i)
      // The CV need intercepts against the injected ledger → reuse/savings surfaced.
      expect(complete.output.assessment.response).toMatch(/reuse|intercept|\$/i)
    }
    // Slice B: the streamed strategy board runs against the LIVE ledger loader.
    expect(loaderCalled).toBe(true)
  })

  it("surfaces an error (no complete) when the ledger loader fails", async () => {
    const loader: PortfolioLedgerLoader = async () => {
      throw new Error("ledger unavailable")
    }
    const orchestrator = new PortfolioStrategyOrchestrator({ loader, sleep: noopSleep })
    const { events, onEvent } = collect()

    await orchestrator.processStream(
      { query: "show the unified data strategy cockpit", threadId: "s2", userId: "u2" },
      onEvent
    )

    const error = events.find((e) => e.type === "error")
    expect(error).toBeDefined()
    expect(events.find((e) => e.type === "complete")).toBeUndefined()
  })
})



