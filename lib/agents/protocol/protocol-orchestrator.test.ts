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
    // score 91, audit_notes ["note"] (0 critical) → auto-advances to in-review
    expect(complete && complete.type === "complete" && complete.output.lifecycle).toBe("in-review")
  })

  it("derives lifecycle at the verdict boundary on the demo path", async () => {
    const graph = { process: vi.fn() }
    const o = new ProtocolStreamOrchestrator({ graph, sleep: noopSleep })

    // RWE comparative-effectiveness demo → score 79, 0 critical → in-review
    const rwe = await collect(o, "RWE comparative effectiveness study protocol using claims data")
    const rweComplete = rwe.find((e) => e.type === "complete")
    expect(rweComplete && rweComplete.type === "complete" && rweComplete.output.lifecycle).toBe("in-review")

    // Phase III RCT oncology demo → score 86 but 1 Critical finding → draft
    const rct = await collect(o, "Draft a Phase III RCT protocol for an oncology therapy")
    const rctComplete = rct.find((e) => e.type === "complete")
    expect(rctComplete && rctComplete.type === "complete" && rctComplete.output.lifecycle).toBe("draft")
  })

  it("emits an error event when the graph throws", async () => {
    const graph = { process: vi.fn().mockRejectedValue(new Error("graph boom")) }
    const o = new ProtocolStreamOrchestrator({ graph, sleep: noopSleep })
    const events = await collect(o, "another novel request qrs")
    expect(events.some((e) => e.type === "error")).toBe(true)
  })
})
