import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

const { requireRoleMock, assessAccessRiskMock, dbExecuteMock } = vi.hoisted(() => ({
    requireRoleMock: vi.fn(),
    assessAccessRiskMock: vi.fn(),
    dbExecuteMock: vi.fn(),
}));

vi.mock("@/lib/api/route-security", async () => {
    const actual = await vi.importActual<typeof import("@/lib/api/route-security")>("@/lib/api/route-security");
    return {
        ...actual,
        requireRole: requireRoleMock,
    };
});

vi.mock("@/packages/core/agents/src/gatekeeper", () => ({
    assessAccessRisk: assessAccessRiskMock,
}));

vi.mock("@/lib/db", () => ({
    db: {
        execute: dbExecuteMock,
    },
}));

describe("POST /api/v1/access", () => {
    beforeEach(() => {
        requireRoleMock.mockReset();
        assessAccessRiskMock.mockReset();
        dbExecuteMock.mockReset();
    });

    it("returns 403 when access guard denies", async () => {
        requireRoleMock.mockResolvedValue({
            response: Response.json({ error: "Forbidden" }, { status: 403 }),
        });

        const req = new Request("http://localhost/api/v1/access", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({}),
        });
        const res = await POST(req);
        expect(res.status).toBe(403);
    });

    it("returns 400 for invalid payload", async () => {
        requireRoleMock.mockResolvedValue({ user: { id: "u1", role: "admin" } });

        const req = new Request("http://localhost/api/v1/access", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId: "", role: "x", assetId: "", sensitivity: "Low" }),
        });
        const res = await POST(req);
        expect(res.status).toBe(400);
    });

    it("assesses and returns risk for valid request", async () => {
        requireRoleMock.mockResolvedValue({ user: { id: "u1", role: "admin" } });
        assessAccessRiskMock.mockResolvedValue({
            riskScore: 55,
            decision: "MANUAL_REVIEW",
            rationale: "test rationale",
        });
        dbExecuteMock.mockResolvedValue({});

        const req = new Request("http://localhost/api/v1/access", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                userId: "user-1",
                role: "analyst",
                assetId: "asset-1",
                sensitivity: "High",
            }),
        });
        const res = await POST(req);
        const body = await res.json();

        expect(res.status).toBe(200);
        expect(body.success).toBe(true);
        expect(assessAccessRiskMock).toHaveBeenCalledTimes(1);
        expect(dbExecuteMock).toHaveBeenCalledTimes(1);
    });
});
