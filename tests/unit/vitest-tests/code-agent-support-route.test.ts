import { beforeEach, describe, expect, it, vi } from "vitest";

const {
    requireAuthenticatedMock,
    buildDeterministicCodeAgentMappingsMock,
} = vi.hoisted(() => ({
    requireAuthenticatedMock: vi.fn(),
    buildDeterministicCodeAgentMappingsMock: vi.fn(),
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
        buildDeterministicCodeAgentMappings: buildDeterministicCodeAgentMappingsMock,
    };
});

import { POST } from "@/app/api/evidence-center/cohorts/code-agent-support/route";

describe("POST /api/evidence-center/cohorts/code-agent-support", () => {
    beforeEach(() => {
        requireAuthenticatedMock.mockReset();
        buildDeterministicCodeAgentMappingsMock.mockReset();
    });

    it("returns deterministic mappings", async () => {
        requireAuthenticatedMock.mockResolvedValue({ user: { id: "u-3" } });
        buildDeterministicCodeAgentMappingsMock.mockReturnValue([
            { term: "type 2 diabetes", candidateCode: "E11.9", confidence: 0.9 },
        ]);

        const req = new Request("http://localhost/api/evidence-center/cohorts/code-agent-support", {
            method: "POST",
            body: JSON.stringify({ protocolId: "p-2", criteriaTerms: ["type 2 diabetes"] }),
        });

        const res = await POST(req);
        const body = await res.json();

        expect(res.status).toBe(200);
        expect(body.nextAction).toBe("finalize_required");
        expect(body.mappings).toHaveLength(1);
        expect(body.supportRequest.id).toBe("code-agent-p-2");
    });

    it("returns auth response when unauthorized", async () => {
        requireAuthenticatedMock.mockResolvedValue({
            response: Response.json({ error: "Authentication required" }, { status: 401 }),
        });

        const req = new Request("http://localhost/api/evidence-center/cohorts/code-agent-support", {
            method: "POST",
            body: JSON.stringify({ protocolId: "p-2", criteriaTerms: ["type 2 diabetes"] }),
        });

        const res = await POST(req);
        expect(res.status).toBe(401);
    });
});
