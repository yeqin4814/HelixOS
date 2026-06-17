import { beforeEach, describe, expect, it, vi } from "vitest";

const {
    requireAuthenticatedMock,
    createCodeSetRequestMock,
} = vi.hoisted(() => ({
    requireAuthenticatedMock: vi.fn(),
    createCodeSetRequestMock: vi.fn(),
}));

vi.mock("@/lib/api/route-security", async () => {
    const actual = await vi.importActual<typeof import("@/lib/api/route-security")>("@/lib/api/route-security");
    return {
        ...actual,
        requireAuthenticated: requireAuthenticatedMock,
    };
});

vi.mock("@/lib/server/cohort-code-list", async () => {
    const actual = await vi.importActual<typeof import("@/lib/server/cohort-code-list")>("@/lib/server/cohort-code-list");
    return {
        ...actual,
        createCodeSetRequest: createCodeSetRequestMock,
    };
});

import { POST } from "@/app/api/evidence-center/cohorts/code-set-requests/route";

describe("POST /api/evidence-center/cohorts/code-set-requests", () => {
    beforeEach(() => {
        requireAuthenticatedMock.mockReset();
        createCodeSetRequestMock.mockReset();
    });

    it("persists request with workspace scope", async () => {
        requireAuthenticatedMock.mockResolvedValue({ user: { id: "u-4" } });
        createCodeSetRequestMock.mockResolvedValue({ id: "csr-1", status: "submitted" });

        const req = new Request("http://localhost/api/evidence-center/cohorts/code-set-requests", {
            method: "POST",
            body: JSON.stringify({
                protocolId: "p-9",
                missingCodeSets: ["HbA1c baseline", "CKD stage"],
            }),
        });

        const res = await POST(req);
        const body = await res.json();

        expect(res.status).toBe(200);
        expect(body.request.id).toBe("csr-1");
        expect(createCodeSetRequestMock).toHaveBeenCalledWith(
            expect.objectContaining({
                workspaceId: "helix-user-u-4",
                protocolId: "p-9",
            })
        );
    });

    it("returns auth response when unauthorized", async () => {
        requireAuthenticatedMock.mockResolvedValue({
            response: Response.json({ error: "Authentication required" }, { status: 401 }),
        });

        const req = new Request("http://localhost/api/evidence-center/cohorts/code-set-requests", {
            method: "POST",
            body: JSON.stringify({ protocolId: "p-9", missingCodeSets: ["HbA1c baseline"] }),
        });

        const res = await POST(req);
        expect(res.status).toBe(401);
    });
});
