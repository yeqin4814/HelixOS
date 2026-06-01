import { beforeEach, describe, expect, it, vi } from "vitest";

import { GET, POST } from "@/app/api/evidence-center/cohorts/definitions/route";

const {
    requireAuthenticatedMock,
    ensureDemoCohortDefinitionSeedsMock,
    createCohortDefinitionDraftMock,
    listCohortDefinitionsMock,
} = vi.hoisted(() => ({
    requireAuthenticatedMock: vi.fn(),
    ensureDemoCohortDefinitionSeedsMock: vi.fn(),
    createCohortDefinitionDraftMock: vi.fn(),
    listCohortDefinitionsMock: vi.fn(),
}));

vi.mock("@/lib/api/route-security", async () => {
    const actual = await vi.importActual<typeof import("@/lib/api/route-security")>(
        "@/lib/api/route-security"
    );
    return {
        ...actual,
        requireAuthenticated: requireAuthenticatedMock,
    };
});

vi.mock("@/lib/server/cohort-library-intent", () => ({
    ensureDemoCohortDefinitionSeeds: ensureDemoCohortDefinitionSeedsMock,
    createCohortDefinitionDraft: createCohortDefinitionDraftMock,
    listCohortDefinitions: listCohortDefinitionsMock,
}));

describe("/api/evidence-center/cohorts/definitions", () => {
    beforeEach(() => {
        requireAuthenticatedMock.mockReset();
        ensureDemoCohortDefinitionSeedsMock.mockReset();
        createCohortDefinitionDraftMock.mockReset();
        listCohortDefinitionsMock.mockReset();
    });

    it("POST returns 403 when auth fails", async () => {
        requireAuthenticatedMock.mockResolvedValue({
            response: Response.json({ error: "Forbidden" }, { status: 403 }),
        });

        const req = new Request("http://localhost/api/evidence-center/cohorts/definitions", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({}),
        });

        const res = await POST(req);
        expect(res.status).toBe(403);
    });

    it("POST validates payload", async () => {
        requireAuthenticatedMock.mockResolvedValue({ user: { id: "u1" } });

        const req = new Request("http://localhost/api/evidence-center/cohorts/definitions", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: "" }),
        });

        const res = await POST(req);
        expect(res.status).toBe(400);
    });

    it("POST creates a draft cohort definition", async () => {
        requireAuthenticatedMock.mockResolvedValue({ user: { id: "User-1" } });
        createCohortDefinitionDraftMock.mockResolvedValue({
            id: "cohort-def-1",
            versionId: "cohort-def-ver-1",
            name: "HF Cohort",
            category: "Cardiology",
            status: "draft",
            criteriaCount: 2,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            tags: ["HF"],
        });

        const req = new Request("http://localhost/api/evidence-center/cohorts/definitions", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: "HF Cohort",
                category: "Cardiology",
                criteria: [
                    { label: "Age >= 18", class: "inclusion", domain: "person", operator: ">=", value: "18" },
                    {
                        label: "Prior transplant",
                        class: "exclusion",
                        domain: "condition_occurrence",
                        operator: "contains",
                        value: "transplant",
                    },
                ],
                tags: ["HF"],
            }),
        });

        const res = await POST(req);
        const body = await res.json();

        expect(res.status).toBe(201);
        expect(body.success).toBe(true);
        expect(createCohortDefinitionDraftMock).toHaveBeenCalledTimes(1);
    });

    it("GET lists cohort definitions", async () => {
        requireAuthenticatedMock.mockResolvedValue({ user: { id: "User-1" } });
        listCohortDefinitionsMock.mockResolvedValue([
            {
                id: "cohort-def-1",
                name: "HF Cohort",
                category: "Cardiology",
                status: "draft",
                summary: "Heart failure population",
                criteriaCount: 2,
                tags: ["HF"],
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            },
        ]);

        const req = new Request("http://localhost/api/evidence-center/cohorts/definitions?limit=5", {
            method: "GET",
        });

        const res = await GET(req);
        const body = await res.json();

        expect(res.status).toBe(200);
        expect(body.data).toHaveLength(1);
        expect(listCohortDefinitionsMock).toHaveBeenCalledWith({
            workspaceId: "helix-user-user-1",
            limit: 5,
        });
        expect(ensureDemoCohortDefinitionSeedsMock).not.toHaveBeenCalled();
    });

    it("GET can request demo seed definitions explicitly", async () => {
        requireAuthenticatedMock.mockResolvedValue({ user: { id: "User-1" } });
        listCohortDefinitionsMock.mockResolvedValue([]);

        const req = new Request(
            "http://localhost/api/evidence-center/cohorts/definitions?limit=5&includeDemoSeed=1",
            { method: "GET" }
        );

        const res = await GET(req);
        expect(res.status).toBe(200);
        expect(ensureDemoCohortDefinitionSeedsMock).toHaveBeenCalledWith("helix-user-user-1");
    });
});
