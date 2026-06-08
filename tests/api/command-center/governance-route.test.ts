import { beforeEach, describe, expect, it, vi } from "vitest"

const { requireAuthenticatedMock, validateJsonMock, processMock } = vi.hoisted(() => ({
  requireAuthenticatedMock: vi.fn(),
  validateJsonMock: vi.fn(),
  processMock: vi.fn(),
}))

vi.mock("@/lib/api/route-security", () => ({
  requireAuthenticated: requireAuthenticatedMock,
  validateJson: validateJsonMock,
}))

vi.mock("@/lib/agents/governance/governance-orchestrator", () => ({
  GovernanceOrchestrator: class {
    process = processMock
  },
}))

describe("POST /api/command-center/governance", () => {
  beforeEach(() => {
    requireAuthenticatedMock.mockReset()
    validateJsonMock.mockReset()
    processMock.mockReset()
  })

  it("returns auth response when unauthenticated", async () => {
    const { POST } = await import("@/app/api/command-center/governance/route")
    requireAuthenticatedMock.mockResolvedValue({
      response: Response.json({ error: "Authentication required" }, { status: 401 }),
    })

    const req = new Request("http://localhost/api/command-center/governance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: "Assess governance posture" }),
    })

    const res = await POST(req as any)
    expect(res.status).toBe(401)
  })

  it("returns LangGraph orchestration payload for governance query", async () => {
    const { POST } = await import("@/app/api/command-center/governance/route")
    requireAuthenticatedMock.mockResolvedValue({ user: { id: "u1", role: "admin" } })
    validateJsonMock.mockReturnValue({
      data: { query: "Assess governance posture", conversationId: "conv-1" },
    })
    processMock.mockResolvedValue({
      result: {
        title: "Governance Risk & Action Summary",
        summary: "High-risk exceptions detected.",
        actions: ["Escalate exception cluster"],
      },
      progress: ["Understanding request", "Running policy checks"],
      orchestration: {
        engine: "langgraph",
        modelTier: "reasoning",
        modelId: "unsloth/Qwen3.6-35B-A3B-GGUF:UD-Q4_K_M",
      },
    })

    const req = new Request("http://localhost/api/command-center/governance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: "Assess governance posture", conversationId: "conv-1" }),
    })

    const res = await POST(req as any)
    const body = await res.json()

    expect(res.status).toBe(200)
    expect(processMock).toHaveBeenCalledWith({
      query: "Assess governance posture",
      threadId: "conv-1",
      userId: "u1",
    })
    expect(body.orchestration.engine).toBe("langgraph")
    expect(body.orchestration.modelId).toContain("Qwen")
  })
})
