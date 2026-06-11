import { describe, it, expect, vi } from "vitest"
import { ProtocolStreamOrchestrator } from "@/lib/agents/protocol/protocol-orchestrator"
import type { ProtocolStreamEvent } from "@/lib/agents/protocol/protocol-types"

const noopSleep = async () => {}

async function collect(o: ProtocolStreamOrchestrator, query: string) {
  const events: ProtocolStreamEvent[] = []
  await o.processStream({ query, threadId: "t1" }, (e) => events.push(e))
  return events
}

describe("ProtocolStreamOrchestrator.processStream — demo-first", () => {
  it("serves a curated scenario WITHOUT invoking the graph", async () => {
    const graph = { process: vi.fn() }
    const o = new ProtocolStreamOrchestrator({ graph, sleep: noopSleep })
    const events = await collect(o, "Draft a Phase III RCT protocol for an oncology therapy")

    expect(graph.process).not.toHaveBeenCalled()
    const phases = events.filter((e) => e.type === "phase").map((e) => (e as { phase: string }).phase)
    expect(phases[0]).toBe("intake")
    expect(phases.at(-1)).toBe("complete")
    const complete = events.find((e) => e.type === "complete")
    expect(complete && complete.type === "complete" && complete.output.qualityScore).toBe(86)
    expect(events.some((e) => e.type === "tool-call")).toBe(true)
    expect(events.some((e) => e.type === "delta")).toBe(true)
  })

  it("falls through to the graph for an unrecognized query", async () => {
    const graph = {
      process: vi.fn().mockResolvedValue({
        status: "completed",
        qualityScore: 91,
        iterations: 1,
        draft_content: "GRAPH DRAFT",
        pico: { summary: "p/i/c/o" },
        audit_notes: ["note"],
        studyType: "interventional",
        methodology: "RCT",
      }),
    }
    const o = new ProtocolStreamOrchestrator({ graph, sleep: noopSleep })
    const events = await collect(o, "some entirely novel authoring request xyz")

    expect(graph.process).toHaveBeenCalledOnce()
    const complete = events.find((e) => e.type === "complete")
    expect(complete && complete.type === "complete" && complete.output.draft).toBe("GRAPH DRAFT")
  })

  it("emits an error event when the graph throws", async () => {
    const graph = { process: vi.fn().mockRejectedValue(new Error("graph boom")) }
    const o = new ProtocolStreamOrchestrator({ graph, sleep: noopSleep })
    const events = await collect(o, "another novel request qrs")
    expect(events.some((e) => e.type === "error")).toBe(true)
  })
})
