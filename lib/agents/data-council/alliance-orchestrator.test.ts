import { describe, it, expect } from "vitest"
import {
  AllianceOrchestrator,
  type AllianceRunner,
} from "@/lib/agents/data-council/alliance-orchestrator"
import type { DataCouncilStreamEvent } from "@/lib/agents/data-council/stream-contract"

const noopSleep = async () => {}

function collect() {
  const events: DataCouncilStreamEvent[] = []
  return { events, onEvent: (e: DataCouncilStreamEvent) => events.push(e) }
}

describe("AllianceOrchestrator.processStream", () => {
  it("emits the full phase sequence then a complete event for a runner response", async () => {
    const runner: AllianceRunner = async () => ({
      text: "Synthesized alliance response.",
      state: { intent: "outreach" },
    })
    const orchestrator = new AllianceOrchestrator({ runner, sleep: noopSleep })
    const { events, onEvent } = collect()

    await orchestrator.processStream(
      { query: "draft something custom and unmatched by demos", threadId: "t1", userId: "u1" },
      onEvent
    )

    const phases = events.filter((e) => e.type === "phase").map((e) => (e as any).phase)
    expect(phases).toEqual([
      "intake",
      "classifying",
      "evaluating",
      "synthesizing",
      "complete",
    ])

    const complete = events.find((e) => e.type === "complete")
    expect(complete).toBeDefined()
    if (complete?.type === "complete") {
      expect(complete.output.assessment.response).toBe("Synthesized alliance response.")
      expect(complete.output.assessment.intent).toBe("outreach")
      // No score on the plain runner path → no banded status.
      expect(complete.output.assessment.status).toBeUndefined()
    }
  })

  it("surfaces an error event when the runner yields no text", async () => {
    const runner: AllianceRunner = async () => ({ text: undefined, state: {} })
    const orchestrator = new AllianceOrchestrator({ runner, sleep: noopSleep })
    const { events, onEvent } = collect()

    await orchestrator.processStream(
      { query: "no-match query that runner cannot answer", threadId: "t2", userId: "u2" },
      onEvent
    )

    const error = events.find((e) => e.type === "error")
    expect(error).toBeDefined()
    expect(events.find((e) => e.type === "complete")).toBeUndefined()
  })

  it("uses the curated demo fast-path and bands status deterministically from score", async () => {
    // Runner should NOT be called when a demo scenario matches.
    let runnerCalled = false
    const runner: AllianceRunner = async () => {
      runnerCalled = true
      return { text: "should not be used", state: {} }
    }
    const orchestrator = new AllianceOrchestrator({ runner, sleep: noopSleep })
    const { events, onEvent } = collect()

    await orchestrator.processStream(
      { query: "Score the Flatiron partnership readiness", threadId: "t3", userId: "u3" },
      onEvent
    )

    expect(runnerCalled).toBe(false)
    const complete = events.find((e) => e.type === "complete")
    expect(complete).toBeDefined()
    if (complete?.type === "complete") {
      // Demo supplies score 78 → deterministic band = Growing.
      expect(complete.output.assessment.score).toBe(78)
      expect(complete.output.assessment.status).toBe("Growing")
      expect(complete.output.assessment.intent).toBe("score_partnership")
    }
  })

  it("does not surface a status when a demo scenario carries no score", async () => {
    const orchestrator = new AllianceOrchestrator({ sleep: noopSleep })
    const { events, onEvent } = collect()

    await orchestrator.processStream(
      { query: "Draft a co-invest outreach email for the vendor", threadId: "t4", userId: "u4" },
      onEvent
    )

    const complete = events.find((e) => e.type === "complete")
    expect(complete).toBeDefined()
    if (complete?.type === "complete") {
      expect(complete.output.assessment.intent).toBe("outreach")
      expect(complete.output.assessment.score).toBeUndefined()
      expect(complete.output.assessment.status).toBeUndefined()
    }
  })
})
