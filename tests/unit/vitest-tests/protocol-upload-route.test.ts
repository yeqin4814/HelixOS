import { beforeEach, describe, expect, it, vi } from "vitest";

const {
    requireAuthenticatedMock,
    saveFileMock,
    orchestratorProcessMock,
    buildCohortIntentPayloadMock,
    upsertCohortIntentArtifactMock,
} = vi.hoisted(() => ({
    requireAuthenticatedMock: vi.fn(),
    saveFileMock: vi.fn(),
    orchestratorProcessMock: vi.fn(),
    buildCohortIntentPayloadMock: vi.fn(),
    upsertCohortIntentArtifactMock: vi.fn(),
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

vi.mock("@/lib/storage/file-provider", () => ({
    fileProvider: {
        saveFile: saveFileMock,
    },
}));

vi.mock("@/packages/core/agents/src/protocol-engine/orchestrator", () => ({
    ProtocolOrchestrator: class {
        process = orchestratorProcessMock;
    },
}));

vi.mock("@/lib/server/cohort-library-intent", () => ({
    buildCohortIntentPayload: buildCohortIntentPayloadMock,
    upsertCohortIntentArtifact: upsertCohortIntentArtifactMock,
}));

import { POST } from "@/app/api/protocol/upload/route";

describe("POST /api/protocol/upload", () => {
    beforeEach(() => {
        requireAuthenticatedMock.mockReset();
        saveFileMock.mockReset();
        orchestratorProcessMock.mockReset();
        buildCohortIntentPayloadMock.mockReset();
        upsertCohortIntentArtifactMock.mockReset();
        vi.restoreAllMocks();
    });

    it("persists cohort intent artifact after successful extraction/orchestration", async () => {
        requireAuthenticatedMock.mockResolvedValue({ user: { id: "user-1", email: "u1@example.com" } });
        saveFileMock.mockResolvedValue("/tmp/protocols/source.docx");
        orchestratorProcessMock.mockResolvedValue({
            state: {
                title: "HF Protocol",
                description: "Heart failure protocol",
                pico: {
                    population: "Adults with HF",
                    intervention: "Drug A",
                    comparator: "SOC",
                    outcome: "Hospitalization",
                },
                methodsLog: [{ step: "extract" }],
                qualityScore: 0.88,
                refinementCount: 1,
            },
            tasks: [{ title: "Inclusion: age >= 18", description: "rule" }],
            status: "completed",
        });
        buildCohortIntentPayloadMock.mockReturnValue({
            protocolId: "proto-from-builder",
            title: "HF Protocol",
            summary: "Heart failure protocol",
            criteria: [],
            assumptions: [],
            unresolvedIssues: [],
            provenance: {
                extractionMethod: "docling_remote",
                generatedAt: new Date().toISOString(),
            },
            confidence: {
                overall: 0.9,
                criteriaCoverage: 1,
            },
        });
        upsertCohortIntentArtifactMock.mockResolvedValue({
            id: "cohort-intent-1",
            version: 1,
            updatedAt: "2026-06-16T00:00:00.000Z",
        });

        const fetchMock = vi
            .spyOn(globalThis, "fetch")
            .mockResolvedValue(
                Response.json({
                    content: "Inclusion criteria\n1) Age >= 18\nExclusion criteria\n1) Prior transplant",
                })
            );

        const form = new FormData();
        form.append(
            "file",
            new File(["dummy protocol body"], "heart-failure.docx", {
                type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            })
        );

        const req = new Request("http://localhost/api/protocol/upload", {
            method: "POST",
            body: form,
        });

        const res = await POST(req as any);
        const body = await res.json();

        expect(res.status).toBe(200);
        expect(fetchMock).toHaveBeenCalledTimes(1);
        expect(buildCohortIntentPayloadMock).toHaveBeenCalledTimes(1);
        expect(upsertCohortIntentArtifactMock).toHaveBeenCalledWith(
            expect.objectContaining({
                workspaceId: "helix-user-user-1",
                title: "HF Protocol",
            })
        );
        expect(body.cohortIntentArtifact).toEqual({
            id: "cohort-intent-1",
            version: 1,
            updatedAt: "2026-06-16T00:00:00.000Z",
        });
    });
});
