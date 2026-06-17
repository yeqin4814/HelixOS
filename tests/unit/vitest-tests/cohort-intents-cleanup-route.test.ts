import { beforeEach, describe, expect, it, vi } from "vitest";

const {
    requireAuthenticatedMock,
    cleanupStaleCohortIntentArtifactsMock,
} = vi.hoisted(() => ({
    requireAuthenticatedMock: vi.fn(),
    cleanupStaleCohortIntentArtifactsMock: vi.fn(),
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
        cleanupStaleCohortIntentArtifacts: cleanupStaleCohortIntentArtifactsMock,
    };
});

import { POST } from "@/app/api/evidence-center/cohorts/intents/cleanup/route";

describe("POST /api/evidence-center/cohorts/intents/cleanup", () => {
    beforeEach(() => {
        requireAuthenticatedMock.mockReset();
        cleanupStaleCohortIntentArtifactsMock.mockReset();
    });

    it("returns 400 on invalid payload", async () => {
        requireAuthenticatedMock.mockResolvedValue({ user: { id: "u-2" } });

        const req = new Request("http://localhost/api/evidence-center/cohorts/intents/cleanup", {
            method: "POST",
            body: JSON.stringify({ olderThanDays: 0 }),
        });

        const res = await POST(req);
        expect(res.status).toBe(400);
    });

    it("returns auth response when unauthorized", async () => {
        requireAuthenticatedMock.mockResolvedValue({
            response: Response.json({ error: "Authentication required" }, { status: 401 }),
        });

        const req = new Request("http://localhost/api/evidence-center/cohorts/intents/cleanup", {
            method: "POST",
            body: JSON.stringify({ olderThanDays: 7 }),
        });

        const res = await POST(req);
        expect(res.status).toBe(401);
    });

    it("runs cleanup for workspace", async () => {
        requireAuthenticatedMock.mockResolvedValue({ user: { id: "u-2" } });
        cleanupStaleCohortIntentArtifactsMock.mockResolvedValue({ deleted: 3, dryRun: false });

        const req = new Request("http://localhost/api/evidence-center/cohorts/intents/cleanup", {
            method: "POST",
            body: JSON.stringify({ olderThanDays: 30 }),
        });

        const res = await POST(req);
        const body = await res.json();

        expect(res.status).toBe(200);
        expect(body.success).toBe(true);
        expect(cleanupStaleCohortIntentArtifactsMock).toHaveBeenCalledWith({
            workspaceId: "helix-user-u-2",
            olderThanDays: 30,
            dryRun: false,
        });
    });
});
