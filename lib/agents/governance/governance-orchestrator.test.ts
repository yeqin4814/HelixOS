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
    getLangChainModelMock.mockReturnValue({ invoke: invokeMock })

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
  })
})
