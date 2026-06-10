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
