import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";

const { requireRoleMock, dbQueryMock, fetchMock } = vi.hoisted(() => ({
    requireRoleMock: vi.fn(),
    dbQueryMock: vi.fn(),
    fetchMock: vi.fn(),
}));

vi.mock("@/lib/api/route-security", async () => {
    const actual = await vi.importActual<typeof import("@/lib/api/route-security")>("@/lib/api/route-security");
    return {
        ...actual,
        requireRole: requireRoleMock,
    };
});

vi.mock("@/lib/db", () => ({
    db: {
        query: dbQueryMock,
    },
}));

describe("GET /api/diagnostics", () => {
    beforeEach(() => {
        requireRoleMock.mockReset();
        dbQueryMock.mockReset();
        fetchMock.mockReset();
        vi.stubGlobal("fetch", fetchMock);
    });

    it("returns 403 when role guard denies access", async () => {
        requireRoleMock.mockResolvedValue({
            response: Response.json({ error: "Forbidden" }, { status: 403 }),
        });
        const res = await GET(new Request("http://localhost/api/diagnostics"));
        expect(res.status).toBe(403);
    });

    it("returns diagnostics with redacted ollama url marker", async () => {
        requireRoleMock.mockResolvedValue({ user: { id: "u1", role: "admin" } });
        dbQueryMock.mockResolvedValue([{ health: 1 }]);
        fetchMock.mockResolvedValue(new Response(JSON.stringify({}), { status: 200 }));

        const prev = process.env.OLLAMA_BASE_URL;
        process.env.OLLAMA_BASE_URL = "https://clinivisa.com/v1";

        const res = await GET(new Request("http://localhost/api/diagnostics"));
        const body = await res.json();

        expect(res.status).toBe(200);
        expect(body.env.OLLAMA_URL_VALUE).toBe("[configured]");
        expect(body.db.status).toBe("connected");
        expect(body.llm.status).toContain("reachable");

        process.env.OLLAMA_BASE_URL = prev;
    });
});
