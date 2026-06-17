import { beforeEach, describe, expect, it, vi } from "vitest";

const {
    requireAuthenticatedMock,
    parseCodeListContentMock,
    createCodeListIngestionMock,
} = vi.hoisted(() => ({
    requireAuthenticatedMock: vi.fn(),
    parseCodeListContentMock: vi.fn(),
    createCodeListIngestionMock: vi.fn(),
}));

vi.mock("@/lib/api/route-security", async () => {
    const actual = await vi.importActual<typeof import("@/lib/api/route-security")>("@/lib/api/route-security");
    return {
        ...actual,
        requireAuthenticated: requireAuthenticatedMock,
    };
});

vi.mock("@/lib/server/cohort-code-list", async () => {
    const actual = await vi.importActual<typeof import("@/lib/server/cohort-code-list")>(
        "@/lib/server/cohort-code-list"
    );
    return {
        ...actual,
        parseCodeListContent: parseCodeListContentMock,
        createCodeListIngestion: createCodeListIngestionMock,
    };
});

import { POST } from "@/app/api/evidence-center/cohorts/code-list-ingestion/route";

describe("POST /api/evidence-center/cohorts/code-list-ingestion", () => {
    beforeEach(() => {
        requireAuthenticatedMock.mockReset();
        parseCodeListContentMock.mockReset();
        createCodeListIngestionMock.mockReset();
    });

    it("returns 400 when file/protocolId missing", async () => {
        requireAuthenticatedMock.mockResolvedValue({ user: { id: "u-1" } });

        const req = new Request("http://localhost/api/evidence-center/cohorts/code-list-ingestion", {
            method: "POST",
            body: new FormData(),
        });

        const res = await POST(req);
        expect(res.status).toBe(400);
    });

    it("returns auth response when unauthorized", async () => {
        requireAuthenticatedMock.mockResolvedValue({
            response: Response.json({ error: "Authentication required" }, { status: 401 }),
        });

        const req = new Request("http://localhost/api/evidence-center/cohorts/code-list-ingestion", {
            method: "POST",
            body: new FormData(),
        });

        const res = await POST(req);
        expect(res.status).toBe(401);
    });

    it("ingests parsed codes and returns finalize signal", async () => {
        requireAuthenticatedMock.mockResolvedValue({ user: { id: "u-1" } });
        parseCodeListContentMock.mockReturnValue({ codes: ["E11.9", "I10"], diagnostics: [] });
        createCodeListIngestionMock.mockResolvedValue({ id: "ing-1", status: "finalize_required", codeCount: 2 });

        const form = new FormData();
        form.append("protocolId", "protocol-1");
        form.append("file", new File(["E11.9\nI10"], "codes.txt", { type: "text/plain" }));

        const req = new Request("http://localhost/api/evidence-center/cohorts/code-list-ingestion", {
            method: "POST",
            body: form,
        });

        const res = await POST(req);
        const body = await res.json();

        expect(res.status).toBe(200);
        expect(body.nextAction).toBe("finalize_required");
        expect(createCodeListIngestionMock).toHaveBeenCalledWith(
            expect.objectContaining({
                workspaceId: "helix-user-u-1",
                protocolId: "protocol-1",
            })
        );
    });
});
