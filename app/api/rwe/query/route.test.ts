import { describe, it, expect, vi, beforeEach } from "vitest";
import { POST } from "./route";

const { queryMock, requireRoleMock } = vi.hoisted(() => ({
    queryMock: vi.fn(),
    requireRoleMock: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
    db: {
        query: queryMock,
    },
}));

vi.mock("@/lib/api/route-security", async () => {
    const actual = await vi.importActual<typeof import("@/lib/api/route-security")>("@/lib/api/route-security");
    return {
        ...actual,
        requireRole: requireRoleMock,
    };
});

describe("POST /api/rwe/query", () => {
    beforeEach(() => {
        queryMock.mockReset();
        requireRoleMock.mockReset();
    });

    it("returns 403 when role guard denies access", async () => {
        requireRoleMock.mockResolvedValue({
            response: Response.json({ error: "Forbidden" }, { status: 403 }),
        });

        const req = new Request("http://localhost/api/rwe/query", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ queryId: "prediabetes_patient_condition_counts" }),
        });

        const res = await POST(req);
        expect(res.status).toBe(403);
    });

    it("returns 400 for non-allowlisted query payload", async () => {
        requireRoleMock.mockResolvedValue({
            user: { id: "u-1", role: "admin" },
        });

        const req = new Request("http://localhost/api/rwe/query", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ queryId: "select * from users" }),
        });

        const res = await POST(req);
        expect(res.status).toBe(400);
    });

    it("executes the allowlisted query id", async () => {
        requireRoleMock.mockResolvedValue({
            user: { id: "u-1", role: "admin" },
        });
        queryMock.mockResolvedValue([{ patient_id: "p1", cond_count: 2 }]);

        const req = new Request("http://localhost/api/rwe/query", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ 
                queryId: "prediabetes_patient_condition_counts",
                studyId: "study-123"
            }),
        });

        const res = await POST(req);
        const body = await res.json();

        expect(res.status).toBe(200);
        // First call: study check, Second call: actual query
        expect(queryMock).toHaveBeenCalledTimes(2);
        expect(queryMock.mock.calls[1][0]).toContain("SELECT patient_id");
        expect(body.results).toEqual([{ patient_id: "p1", cond_count: 2 }]);
    });
});
