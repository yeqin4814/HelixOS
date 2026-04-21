import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET, POST } from "./route";

const { requireAuthenticatedMock, generateTextMock, getSubAgentsMock } = vi.hoisted(() => ({
    requireAuthenticatedMock: vi.fn(),
    generateTextMock: vi.fn(),
    getSubAgentsMock: vi.fn(),
}));

vi.mock("@/lib/api/route-security", async () => {
    const actual = await vi.importActual<typeof import("@/lib/api/route-security")>("@/lib/api/route-security");
    return {
        ...actual,
        requireAuthenticated: requireAuthenticatedMock,
    };
});

vi.mock("@/packages/core/agents/src/platform-agents", () => {
    const agent = {
        name: "Protocol Agent",
        purpose: "Protocol generation",
        getSubAgents: getSubAgentsMock,
        generateText: generateTextMock,
    };

    return {
        platformAgents: { "protocol-agent": agent },
        getAgentMetadata: vi.fn(() => ({
            id: "protocol-agent",
            name: "Protocol Agent",
            purpose: "Protocol generation",
            toolCount: 0,
            subAgentCount: 1,
            subAgents: [{ name: "Planner", purpose: "Planning" }],
        })),
    };
});

vi.mock("@/packages/core/agents/src/evidence-agents", () => ({
    evidenceAgents: {},
}));

describe("Agent detail route", () => {
    beforeEach(() => {
        requireAuthenticatedMock.mockReset();
        generateTextMock.mockReset();
        getSubAgentsMock.mockReset();
        getSubAgentsMock.mockReturnValue([{ name: "Planner", purpose: "Planning" }]);
    });

    it("returns auth response when unauthenticated", async () => {
        requireAuthenticatedMock.mockResolvedValue({
            response: Response.json({ error: "Authentication required" }, { status: 401 }),
        });

        const req = new Request("http://localhost/api/agents/protocol-agent");
        const res = await GET(req as any, { params: Promise.resolve({ agentId: "protocol-agent" }) });
        expect(res.status).toBe(401);
    });

    it("returns 400 for invalid POST payload", async () => {
        requireAuthenticatedMock.mockResolvedValue({ user: { id: "u1", role: "admin" } });

        const req = new Request("http://localhost/api/agents/protocol-agent", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: "" }),
        });
        const res = await POST(req as any, { params: Promise.resolve({ agentId: "protocol-agent" }) });
        expect(res.status).toBe(400);
    });

    it("uses provided conversation id for session and response", async () => {
        requireAuthenticatedMock.mockResolvedValue({ user: { id: "u1", role: "admin" } });
        generateTextMock.mockResolvedValue({ text: "ok" });

        const req = new Request("http://localhost/api/agents/protocol-agent", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: "hello", conversationId: "conv-123" }),
        });
        const res = await POST(req as any, { params: Promise.resolve({ agentId: "protocol-agent" }) });
        const body = await res.json();

        expect(res.status).toBe(200);
        expect(generateTextMock).toHaveBeenCalledWith("hello", {
            sessionId: "conv-123",
            userId: "u1",
        });
        expect(body.conversationId).toBe("conv-123");
    });
});
