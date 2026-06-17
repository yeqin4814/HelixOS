import { beforeEach, describe, expect, it, vi } from "vitest";

const { requireAuthenticatedMock, listCohortIntentArtifactsMock } = vi.hoisted(() => ({
    requireAuthenticatedMock: vi.fn(),
    listCohortIntentArtifactsMock: vi.fn(),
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
        listCohortIntentArtifacts: listCohortIntentArtifactsMock,
    };
});

import { GET } from "@/app/api/evidence-center/cohorts/intents/route";

describe("GET /api/evidence-center/cohorts/intents", () => {
    beforeEach(() => {
        requireAuthenticatedMock.mockReset();
        listCohortIntentArtifactsMock.mockReset();
    });

    it("returns auth response when unauthorized", async () => {
        requireAuthenticatedMock.mockResolvedValue({
            response: Response.json({ error: "Authentication required" }, { status: 401 }),
        });

        const req = new Request("http://localhost/api/evidence-center/cohorts/intents?limit=10");
        const res = await GET(req);

        expect(res.status).toBe(401);
    });

    it("lists cohort intent artifacts for authenticated workspace", async () => {
        requireAuthenticatedMock.mockResolvedValue({ user: { id: "U-1" } });
        listCohortIntentArtifactsMock.mockResolvedValue([{ id: "intent-1", protocolId: "p1" }]);

        const req = new Request("http://localhost/api/evidence-center/cohorts/intents?limit=10");
        const res = await GET(req);
        const body = await res.json();

        expect(res.status).toBe(200);
        expect(body.success).toBe(true);
        expect(body.data).toHaveLength(1);
        expect(listCohortIntentArtifactsMock).toHaveBeenCalledWith({
            workspaceId: "helix-user-u-1",
            limit: 10,
        });
    });
});
