import { beforeEach, describe, expect, it, vi } from "vitest"

const {
  requireAuthenticatedMock,
  validateJsonMock,
  dispatchSemanticActionMock,
} = vi.hoisted(() => ({
  requireAuthenticatedMock: vi.fn(),
  validateJsonMock: vi.fn(),
  dispatchSemanticActionMock: vi.fn(),
}))

vi.mock("@/lib/api/route-security", () => ({
  requireAuthenticated: requireAuthenticatedMock,
  validateJson: validateJsonMock,
}))

vi.mock("@/lib/actions/semantic-actions", () => ({
  dispatchSemanticAction: dispatchSemanticActionMock,
}))

describe("Governance API routes", () => {
  beforeEach(() => {
    requireAuthenticatedMock.mockReset()
    validateJsonMock.mockReset()
    dispatchSemanticActionMock.mockReset()
  })

  it("GET /api/governance/audit returns semantic audit payload", async () => {
    const { GET } = await import("@/app/api/governance/audit/route")

    requireAuthenticatedMock.mockResolvedValue({ user: { id: "u1", role: "admin" } })
    dispatchSemanticActionMock.mockResolvedValue({
      recentActivity: [{ id: "evt-1", status: "Logged" }],
    })

    const req = new Request("http://localhost/api/governance/audit", { method: "GET" })
    const res = await GET(req as any)
    const body = await res.json()

    expect(res.status).toBe(200)
    expect(body.success).toBe(true)
    expect(dispatchSemanticActionMock).toHaveBeenCalledWith("AuditAgentActivity", {})
  })

  it("POST /api/governance/veto validates input and dispatches veto", async () => {
    const { POST } = await import("@/app/api/governance/veto/route")

    requireAuthenticatedMock.mockResolvedValue({ user: { id: "u1", role: "admin" } })
    validateJsonMock.mockReturnValue({
      data: { actionId: "evt-101", reason: "test" },
    })
    dispatchSemanticActionMock.mockResolvedValue({ status: "VETOED" })

    const req = new Request("http://localhost/api/governance/veto", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ actionId: "evt-101", reason: "test" }),
    })

    const res = await POST(req as any)
    const body = await res.json()

    expect(res.status).toBe(200)
    expect(body.success).toBe(true)
    expect(dispatchSemanticActionMock).toHaveBeenCalledWith("VetoGovernanceAction", {
      actionId: "evt-101",
      reason: "test",
    })
  })

  it("POST /api/governance/revert validates input and dispatches revert", async () => {
    const { POST } = await import("@/app/api/governance/revert/route")

    requireAuthenticatedMock.mockResolvedValue({ user: { id: "u1", role: "admin" } })
    validateJsonMock.mockReturnValue({
      data: { actionId: "evt-101" },
    })
    dispatchSemanticActionMock.mockResolvedValue({ status: "REVERTED" })

    const req = new Request("http://localhost/api/governance/revert", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ actionId: "evt-101" }),
    })

    const res = await POST(req as any)
    const body = await res.json()

    expect(res.status).toBe(200)
    expect(body.success).toBe(true)
    expect(dispatchSemanticActionMock).toHaveBeenCalledWith("RevertGovernanceAction", {
      actionId: "evt-101",
    })
  })
})
