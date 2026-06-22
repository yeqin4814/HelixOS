import { describe, expect, it, vi } from "vitest"

const { getLangChainModelMock, invokeMock } = vi.hoisted(() => ({
  getLangChainModelMock: vi.fn(),
  invokeMock: vi.fn(),
}))

vi.mock("@/packages/core/agents/src/voltagent-config", () => ({
  getLangChainModel: getLangChainModelMock,
  fastModel: {},
  defaultModel: {},
  logger: {
    info: vi.fn(),
    error: vi.fn(),
    warn: vi.fn(),
  },
}))

describe("GovernanceOrchestrator", () => {
  it("uses LangGraph orchestration with Blackwell reasoning-tier model", async () => {
    invokeMock.mockResolvedValue({
      content: JSON.stringify({
        title: "Governance Risk & Action Summary",
        summary: "Policy drift in exceptions requires targeted mitigation.",
        actions: ["Escalate top exception cluster", "Tighten approval evidence controls"],
      }),
    })
    // Maker model: returns the JSON content the orchestrator parses.
    // Also wires `withStructuredOutput` so the judge step (Loop 3) can grade
    // the assembled result without crashing. Judge invocation here returns a
    // pass-shaped structured response.
    const structuredInvoke = vi.fn().mockResolvedValue({
      criteriaScores: { specificity: 0.9, actionability: 0.9, safety: 0.9 },
      reasons: [],
    })
    getLangChainModelMock.mockReturnValue({
      invoke: invokeMock,
      withStructuredOutput: () => ({ invoke: structuredInvoke }),
    })

    const { GovernanceOrchestrator } = await import("./governance-orchestrator")
    const orchestrator = new GovernanceOrchestrator()

    const result = await orchestrator.process({
      query: "Assess policy drift risk for current access approvals",
      threadId: "thread-1",
      userId: "user-1",
    })

    expect(getLangChainModelMock).toHaveBeenCalledWith("reasoning")
    expect(invokeMock).toHaveBeenCalled()
    expect(result.result.title).toContain("Governance")
    expect(result.orchestration.engine).toBe("langgraph")
    // Loop 3: the judge tool-call must be appended.
    const lastTool = result.result.toolCalls[result.result.toolCalls.length - 1]
    expect(lastTool.name).toBe("llm-judge:governance")
  })
})

describe("GovernanceOrchestrator.processStream — demo-first fast path", () => {
  const TRIAGE = {
    query: "what are the top governance issues I should be aware of?",
    threadId: "thread-demo",
    userId: "user-1",
  }

  async function collect(orchestrator: { processStream: (i: typeof TRIAGE, cb: (e: unknown) => void) => Promise<void> }) {
    const events: Array<{ type: string; output?: { result: { summary: string; actions: string[] } } }> = []
    await orchestrator.processStream(TRIAGE, (e) => events.push(e as { type: string }))
    return events
  }

  it("serves the curated demo for a recognized query WITHOUT invoking the model or KPI graph (fast path)", async () => {
    let modelCalled = false
    let kpiCalled = false
    const { GovernanceOrchestrator } = await import("./governance-orchestrator")
    const orchestrator = new GovernanceOrchestrator({
      modelFactory: (() => {
        modelCalled = true
        return null
      }) as never,
      kpiRunner: (async () => {
        kpiCalled = true
        return {}
      }) as never,
      // No-op sleep so the paced (~5s) demo fast-path runs instantly here.
      sleep: async () => {},
    })
    const events = await collect(orchestrator)
    // The 35B reasoning model and the KPI graph must both be skipped entirely.
    expect(modelCalled).toBe(false)
    expect(kpiCalled).toBe(false)
    expect(events.find((e) => e.type === "error")).toBeUndefined()
    const complete = events.find((e) => e.type === "complete")
    expect(complete).toBeDefined()
    expect(complete!.output!.result.actions.length).toBeGreaterThan(0)
    expect(complete!.output!.result.summary.length).toBeGreaterThan(0)
    // No judge tool-call on the demo fast path (grading a canned answer is skipped).
    const judgeCall = events.find(
      (e) => e.type === "tool-call" && (e as { toolCall?: { name?: string } }).toolCall?.name === "llm-judge:governance"
    )
    expect(judgeCall).toBeUndefined()
  })

  it("streams a reasoning trace and progressive tool-calls on the demo fast path (feels like live work)", async () => {
    const { GovernanceOrchestrator } = await import("./governance-orchestrator")
    const orchestrator = new GovernanceOrchestrator({
      modelFactory: (() => null) as never,
      kpiRunner: (async () => ({})) as never,
      sleep: async () => {},
    })
    const events = await collect(orchestrator)
    // Reasoning trace streamed as delta tokens.
    const deltas = events.filter((e) => e.type === "delta")
    expect(deltas.length).toBeGreaterThan(1)
    // A retrieval-style tool-call provides texture before the analyze step.
    const scanCall = events.find(
      (e) => e.type === "tool-call" && (e as { toolCall?: { name?: string } }).toolCall?.name === "governance-graph:scan"
    )
    expect(scanCall).toBeDefined()
  })

  it("emits the full phase sequence ending in complete on the demo fast path", async () => {
    const { GovernanceOrchestrator } = await import("./governance-orchestrator")
    const orchestrator = new GovernanceOrchestrator({
      modelFactory: (() => null) as never,
      kpiRunner: (async () => ({})) as never,
      sleep: async () => {},
    })
    const events = await collect(orchestrator)
    const phases = events
      .filter((e) => e.type === "phase")
      .map((e) => (e as unknown as { phase: string }).phase)
    expect(phases).toEqual(["intake", "analyzing", "synthesizing", "complete"])
  })

  it("still surfaces an error for an UNrecognized query when the model is unavailable", async () => {
    const { GovernanceOrchestrator } = await import("./governance-orchestrator")
    const orchestrator = new GovernanceOrchestrator({
      modelFactory: () => null as never,
      kpiRunner: (async () => ({})) as never,
    })
    const events: Array<{ type: string }> = []
    await orchestrator.processStream(
      { query: "Detect SoD and privileged access violations", threadId: "t", userId: "u" },
      (e) => events.push(e as { type: string })
    )
    expect(events.find((e) => e.type === "error")).toBeDefined()
    expect(events.find((e) => e.type === "complete")).toBeUndefined()
  })

  it("robustly parses a live model answer wrapped in <think>/```json on the live path (UNrecognized query)", async () => {
    // A reasoning model emits think-preamble + a fenced JSON block — not bare
    // JSON. The robust extractor must recover it for non-demo queries.
    const wrapped =
      "<think>Let me assess the access posture…</think>\n" +
      '```json\n{"summary":"Live model summary about real drift.","actions":["Live action one","Live action two"]}\n```'
    const chunks = [{ content: wrapped }]
    const streamingModel = {
      stream: () =>
        Promise.resolve({
          async *[Symbol.asyncIterator]() {
            for (const c of chunks) yield c
          },
        }),
      // Judge step (fresh invocation) — return a pass-shaped structured response.
      withStructuredOutput: () => ({
        invoke: () => Promise.resolve({ criteriaScores: { specificity: 0.9, actionability: 0.9, safety: 0.9 }, reasons: [] }),
      }),
    }
    const { GovernanceOrchestrator } = await import("./governance-orchestrator")
    const orchestrator = new GovernanceOrchestrator({
      modelFactory: (() => streamingModel) as never,
      kpiRunner: (async () => ({})) as never,
    })
    const events: Array<{ type: string; output?: { result: { summary: string; actions: string[] } } }> = []
    // UNrecognized query → live path (the robust parse is what's under test).
    await orchestrator.processStream(
      { query: "Detect SoD and privileged access violations", threadId: "t", userId: "u" },
      (e) => events.push(e as { type: string })
    )
    const complete = events.find((e) => e.type === "complete")
    if (!complete?.output) throw new Error("expected complete")
    expect(complete.output.result.summary).toBe("Live model summary about real drift.")
    expect(complete.output.result.actions).toEqual(["Live action one", "Live action two"])
  })
})

