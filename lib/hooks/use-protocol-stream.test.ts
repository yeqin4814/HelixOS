// @vitest-environment jsdom
import { describe, it, expect, vi } from "vitest"
import { renderHook, waitFor } from "@testing-library/react"
import { useProtocolStream } from "@/lib/hooks/use-protocol-stream"
import type { ProtocolClient } from "@/lib/agents/protocol/protocol-client"

function fakeClient(events: unknown[]): ProtocolClient {
  return {
    async *stream() {
      for (const e of events) yield e as never
    },
  }
}

describe("useProtocolStream", () => {
  it("dispatches meta, phase, and complete to handlers", async () => {
    const onMeta = vi.fn()
    const onPhase = vi.fn()
    const onComplete = vi.fn()
    const client = fakeClient([
      { type: "meta", conversationId: "c1" },
      { type: "phase", phase: "intake", step: 1, label: "Receiving authoring intent" },
      { type: "complete", output: { draft: "d", picoSummary: "", findings: [], qualityScore: 86, iterations: 2, orchestration: { engine: "langgraph", modelTier: "reasoning" } } },
    ])
    renderHook(() =>
      useProtocolStream({ id: "r1", query: "Phase III RCT oncology" }, { onMeta, onPhase, onComplete }, client)
    )
    await waitFor(() => expect(onComplete).toHaveBeenCalledOnce())
    expect(onMeta).toHaveBeenCalledWith("c1")
    expect(onPhase).toHaveBeenCalled()
  })
})
