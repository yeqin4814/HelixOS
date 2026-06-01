import { beforeEach, describe, expect, it, vi } from "vitest";

const { requireAuthenticatedMock, getCohortIntentArtifactMock, finalizeCohortIntentArtifactMock } = vi.hoisted(() => ({
    requireAuthenticatedMock: vi.fn(),
    getCohortIntentArtifactMock: vi.fn(),
    finalizeCohortIntentArtifactMock: vi.fn(),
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
        finalizeCohortIntentArtifact: finalizeCohortIntentArtifactMock,
    };
});

import { POST } from "@/app/api/evidence-center/cohorts/finalize/route";

describe("POST /api/evidence-center/cohorts/finalize", () => {
    beforeEach(() => {
        requireAuthenticatedMock.mockReset();
        getCohortIntentArtifactMock.mockReset();
        finalizeCohortIntentArtifactMock.mockReset();
    });

    it("returns 401 when authentication fails", async () => {
        requireAuthenticatedMock.mockResolvedValue({
            response: Response.json({ error: "Authentication required" }, { status: 401 }),
        });

        const req = new Request("http://localhost/api/evidence-center/cohorts/finalize", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ protocolId: "protocol-1" }),
        });

        const res = await POST(req);
        expect(res.status).toBe(401);
    });

    it("returns 400 for invalid payload", async () => {
        requireAuthenticatedMock.mockResolvedValue({ user: { id: "u-1", email: "u1@example.com" } });

        const req = new Request("http://localhost/api/evidence-center/cohorts/finalize", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ protocolId: "" }),
        });

        const res = await POST(req);
        expect(res.status).toBe(400);
    });

    it("returns 404 when protocol intent artifact does not exist in authenticated workspace", async () => {
        requireAuthenticatedMock.mockResolvedValue({ user: { id: "u-1", email: "u1@example.com" } });
        getCohortIntentArtifactMock.mockResolvedValue(null);

        const req = new Request("http://localhost/api/evidence-center/cohorts/finalize", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ protocolId: "protocol-1" }),
        });

        const res = await POST(req);
        expect(res.status).toBe(404);
    });

    it("returns 422 when policy gates block finalization", async () => {
        requireAuthenticatedMock.mockResolvedValue({ user: { id: "u-1", email: "u1@example.com" } });
        getCohortIntentArtifactMock.mockResolvedValue({ id: "intent-1", protocolId: "protocol-1" });
        finalizeCohortIntentArtifactMock.mockResolvedValue({
            ok: false,
            reason: "unresolved_issues",
            message: "Resolve extraction unresolved issues before finalizing.",
        });

        const req = new Request("http://localhost/api/evidence-center/cohorts/finalize", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ protocolId: "protocol-1" }),
        });

        const res = await POST(req);
        const body = await res.json();

        expect(res.status).toBe(422);
        expect(body.error).toBe("Resolve extraction unresolved issues before finalizing.");
        expect(body.reason).toBe("unresolved_issues");
    });

    it("finalizes cohort intent artifact and returns saved state", async () => {
        requireAuthenticatedMock.mockResolvedValue({ user: { id: "u-1", email: "u1@example.com" } });
        getCohortIntentArtifactMock.mockResolvedValue({ id: "intent-1", protocolId: "protocol-1" });
        finalizeCohortIntentArtifactMock.mockResolvedValue({
            ok: true,
            saved: true,
            idempotent: false,
            artifact: {
                id: "intent-1",
                protocolId: "protocol-1",
                status: "saved",
                verificationState: "saved",
                verifiedBy: "u-1",
                verifiedAt: "2026-05-30T12:00:00.000Z",
            },
        });

        const req = new Request("http://localhost/api/evidence-center/cohorts/finalize", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ protocolId: "protocol-1" }),
        });

        const res = await POST(req);
        const body = await res.json();

        expect(res.status).toBe(200);
        expect(body.success).toBe(true);
        expect(body.data.status).toBe("saved");
        expect(body.data.verificationState).toBe("saved");
        expect(body.data.idempotent).toBe(false);
    });

    it("forwards mapping review decisions to finalize persistence", async () => {
        requireAuthenticatedMock.mockResolvedValue({ user: { id: "u-1", email: "u1@example.com" } });
        getCohortIntentArtifactMock.mockResolvedValue({ id: "intent-1", protocolId: "protocol-1" });
        finalizeCohortIntentArtifactMock.mockResolvedValue({
            ok: true,
            saved: true,
            idempotent: false,
            artifact: {
                id: "intent-1",
                protocolId: "protocol-1",
                status: "saved",
                verificationState: "saved",
                verifiedBy: "u-1",
                verifiedAt: "2026-05-30T12:00:00.000Z",
            },
        });

        const req = new Request("http://localhost/api/evidence-center/cohorts/finalize", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                protocolId: "protocol-1",
                mappingReviews: [{ term: "Age >= 18", decision: "approved" }],
            }),
        });

        const res = await POST(req);
        expect(res.status).toBe(200);
        expect(finalizeCohortIntentArtifactMock).toHaveBeenCalledWith(
            expect.objectContaining({
                mappingReviews: [{ term: "Age >= 18", decision: "approved" }],
            })
        );
    });

    it("is idempotent when artifact is already finalized", async () => {
        requireAuthenticatedMock.mockResolvedValue({ user: { id: "u-1", email: "u1@example.com" } });
        getCohortIntentArtifactMock.mockResolvedValue({ id: "intent-1", protocolId: "protocol-1" });
        finalizeCohortIntentArtifactMock.mockResolvedValue({
            ok: true,
            saved: true,
            idempotent: true,
            artifact: {
                id: "intent-1",
                protocolId: "protocol-1",
                status: "saved",
                verificationState: "saved",
                verifiedBy: "u-1",
                verifiedAt: "2026-05-30T12:00:00.000Z",
            },
        });

        const req = new Request("http://localhost/api/evidence-center/cohorts/finalize", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ protocolId: "protocol-1" }),
        });

        const res = await POST(req);
        const body = await res.json();

        expect(res.status).toBe(200);
        expect(body.success).toBe(true);
        expect(body.data.idempotent).toBe(true);
    });
});