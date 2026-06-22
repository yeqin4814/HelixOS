import { beforeEach, describe, expect, it, vi } from "vitest";

const {
    requireAuthenticatedMock,
    getCohortIntentArtifactMock,
} = vi.hoisted(() => ({
    requireAuthenticatedMock: vi.fn(),
    getCohortIntentArtifactMock: vi.fn(),
}));

vi.mock("@/lib/api/route-security", async () => {
    const actual = await vi.importActual<typeof import("@/lib/api/route-security")>("@/lib/api/route-security");
    return {
        ...actual,
        requireAuthenticated: requireAuthenticatedMock,
    };
});

vi.mock("@/lib/server/cohort-library-intent", async () => {
    const actual = await vi.importActual<typeof import("@/lib/server/cohort-library-intent")>(
        "@/lib/server/cohort-library-intent"
    );
    return {
        ...actual,
        getCohortIntentArtifact: getCohortIntentArtifactMock,
    };
});

import { POST } from "@/app/api/protocol/extract-criteria/route";

describe("POST /api/protocol/extract-criteria", () => {
    beforeEach(() => {
        requireAuthenticatedMock.mockReset();
        getCohortIntentArtifactMock.mockReset();
    });

    it("extracts inclusion and exclusion from cohort artifact", async () => {
        requireAuthenticatedMock.mockResolvedValue({ user: { id: "u-9" } });
        getCohortIntentArtifactMock.mockResolvedValue({
            payload: {
                criteria: [
                    { label: "Age >= 18", class: "inclusion" },
                    { label: "Renal failure", class: "exclusion" },
                ],
                confidence: { overall: 0.91 },
            },
        });

        const req = new Request("http://localhost/api/protocol/extract-criteria", {
            method: "POST",
            body: JSON.stringify({ protocolId: "p-1" }),
        });

        const res = await POST(req);
        const body = await res.json();

        expect(res.status).toBe(200);
        expect(body.inclusion).toEqual([{ text: "Age >= 18", class: "inclusion" }]);
        expect(body.exclusion).toEqual([{ text: "Renal failure", class: "exclusion" }]);
        expect(body.confidence).toBe(0.91);
        expect(getCohortIntentArtifactMock).toHaveBeenCalledWith({
            workspaceId: "helix-user-u-9",
            protocolId: "p-1",
        });
    });

    it("returns auth response when unauthorized", async () => {
        requireAuthenticatedMock.mockResolvedValue({
            response: Response.json({ error: "Authentication required" }, { status: 401 }),
        });

        const req = new Request("http://localhost/api/protocol/extract-criteria", {
            method: "POST",
            body: JSON.stringify({ protocolId: "p-1" }),
        });

        const res = await POST(req);
        expect(res.status).toBe(401);
    });

    it("falls back to heuristic extraction from fallbackText when persisted criteria are missing", async () => {
        requireAuthenticatedMock.mockResolvedValue({ user: { id: "u-10" } });
        getCohortIntentArtifactMock.mockResolvedValue({
            payload: {
                criteria: [],
            },
        });

        const req = new Request("http://localhost/api/protocol/extract-criteria", {
            method: "POST",
            body: JSON.stringify({
                protocolId: "p-2",
                fallbackText:
                    "Inclusion criteria: Adults aged 18+ with T2D. Exclusion criteria: Must not have ESRD history.",
            }),
        });

        const res = await POST(req);
        const body = await res.json();

        expect(res.status).toBe(200);
        expect(body.source).toBe("client_fallback");
        expect(body.method).toBe("heuristic");
        expect(body.inclusion.length).toBeGreaterThan(0);
        expect(body.exclusion.length).toBeGreaterThan(0);
    });
});
