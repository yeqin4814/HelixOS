import { beforeEach, describe, expect, it, vi } from "vitest";
import { EventEmitter } from "node:events";

const {
    requireAuthenticatedMock,
    saveFileMock,
    orchestratorProcessMock,
    buildCohortIntentPayloadMock,
    upsertCohortIntentArtifactMock,
    recordProtocolUploadMemoryDecisionMock,
    spawnMock,
} = vi.hoisted(() => ({
    requireAuthenticatedMock: vi.fn(),
    saveFileMock: vi.fn(),
    orchestratorProcessMock: vi.fn(),
    buildCohortIntentPayloadMock: vi.fn(),
    upsertCohortIntentArtifactMock: vi.fn(),
    recordProtocolUploadMemoryDecisionMock: vi.fn(),
    spawnMock: vi.fn(),
}));

vi.mock("child_process", () => ({
    spawn: spawnMock,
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

vi.mock("@/lib/server/protocol-upload-memory", () => ({
    recordProtocolUploadMemoryDecision: recordProtocolUploadMemoryDecisionMock,
}));

import { POST } from "@/app/api/protocol/upload/route";

function mockPythonSpawnOnce(output: { code: number; stdout?: string; stderr?: string }) {
    spawnMock.mockImplementationOnce(() => {
        const proc = new EventEmitter() as EventEmitter & {
            stdout: EventEmitter;
            stderr: EventEmitter;
            kill: ReturnType<typeof vi.fn>;
        };
        proc.stdout = new EventEmitter();
        proc.stderr = new EventEmitter();
        proc.kill = vi.fn();

        queueMicrotask(() => {
            if (output.stdout) proc.stdout.emit("data", Buffer.from(output.stdout));
            if (output.stderr) proc.stderr.emit("data", Buffer.from(output.stderr));
            proc.emit("close", output.code);
        });

        return proc;
    });
}

describe("POST /api/protocol/upload", () => {
    beforeEach(() => {
        requireAuthenticatedMock.mockReset();
        saveFileMock.mockReset();
        orchestratorProcessMock.mockReset();
        buildCohortIntentPayloadMock.mockReset();
        upsertCohortIntentArtifactMock.mockReset();
        recordProtocolUploadMemoryDecisionMock.mockReset();
        spawnMock.mockReset();
        vi.restoreAllMocks();
        delete process.env.PADDLEOCR_PROTOCOL_FALLBACK_ENABLED;
        delete process.env.PADDLEOCR_PROTOCOL_CLASSIFY_ENABLED;
        delete process.env.PADDLEOCR_API_URL;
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
        recordProtocolUploadMemoryDecisionMock.mockResolvedValue(undefined);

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
        expect(body.full_source_preview).toContain("Inclusion criteria");
        expect(body.raw_preview.length).toBeLessThanOrEqual(500);
        expect(body.cohortIntentArtifact).toEqual({
            id: "cohort-intent-1",
            version: 1,
            updatedAt: "2026-06-16T00:00:00.000Z",
        });
        expect(recordProtocolUploadMemoryDecisionMock).toHaveBeenCalledWith(
            expect.objectContaining({
                tenantId: "helix-user-user-1",
                protocolTitle: "HF Protocol",
                extractionMethod: "docling_remote",
                agent: "protocol-upload-route",
            })
        );
    });

    it("uses local OCR fallback for pdf when enabled and accepts text-only python output", async () => {
        process.env.PADDLEOCR_PROTOCOL_FALLBACK_ENABLED = "true";

        requireAuthenticatedMock.mockResolvedValue({ user: { id: "user-2", email: "u2@example.com" } });
        saveFileMock.mockResolvedValue("/tmp/protocols/source.pdf");
        orchestratorProcessMock.mockResolvedValue({
            state: {
                title: "Fallback PDF",
                description: "PDF protocol",
                pico: null,
                methodsLog: [],
                qualityScore: 0.8,
                refinementCount: 0,
            },
            tasks: [],
            status: "completed",
        });
        buildCohortIntentPayloadMock.mockReturnValue({
            protocolId: "proto-fallback",
            title: "Fallback PDF",
            summary: "PDF protocol",
            criteria: [],
            assumptions: [],
            unresolvedIssues: [],
            provenance: {
                extractionMethod: "paddleocr_local",
                generatedAt: new Date().toISOString(),
            },
            confidence: {
                overall: 0.85,
                criteriaCoverage: 0.7,
            },
        });
        upsertCohortIntentArtifactMock.mockResolvedValue({
            id: "cohort-intent-2",
            version: 2,
            updatedAt: "2026-06-19T00:00:00.000Z",
        });

        vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("docling unavailable"));
        mockPythonSpawnOnce({
            code: 0,
            stdout: JSON.stringify({ text: "OCR text from fallback", method: "paddleocr_local" }),
        });

        const form = new FormData();
        form.append("file", new File(["pdf-bytes"], "fallback.pdf", { type: "application/pdf" }));

        const req = new Request("http://localhost/api/protocol/upload", {
            method: "POST",
            body: form,
        });

        const res = await POST(req as any);
        const body = await res.json();

        expect(res.status).toBe(200);
        expect(body.extraction_method).toBe("paddleocr_local");
        expect(buildCohortIntentPayloadMock).toHaveBeenCalledWith(
            expect.objectContaining({
                extractionMethod: "paddleocr_local",
                sourcePreview: "OCR text from fallback",
            })
        );
        expect(spawnMock).toHaveBeenCalledWith(
            "python3",
            expect.arrayContaining([expect.stringContaining("extract_vision.py"), expect.any(String), "--mode", "ocr"])
        );
    });

    it("continues when optional classification fails", async () => {
        process.env.PADDLEOCR_PROTOCOL_FALLBACK_ENABLED = "true";
        process.env.PADDLEOCR_PROTOCOL_CLASSIFY_ENABLED = "true";

        requireAuthenticatedMock.mockResolvedValue({ user: { id: "user-3", email: "u3@example.com" } });
        saveFileMock.mockResolvedValue("/tmp/protocols/source.pdf");
        orchestratorProcessMock.mockResolvedValue({
            state: {
                title: "Classification fallback",
                description: "Classification should not block",
                pico: null,
                methodsLog: [],
                qualityScore: 0.75,
                refinementCount: 0,
            },
            tasks: [],
            status: "completed",
        });
        buildCohortIntentPayloadMock.mockReturnValue({
            protocolId: "proto-fallback-2",
            title: "Classification fallback",
            summary: "Classification should not block",
            criteria: [],
            assumptions: [],
            unresolvedIssues: [],
            provenance: {
                extractionMethod: "paddleocr_local",
                generatedAt: new Date().toISOString(),
            },
            confidence: {
                overall: 0.81,
                criteriaCoverage: 0.65,
            },
        });
        upsertCohortIntentArtifactMock.mockResolvedValue({
            id: "cohort-intent-3",
            version: 1,
            updatedAt: "2026-06-19T00:00:00.000Z",
        });

        vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("docling unavailable"));
        mockPythonSpawnOnce({
            code: 0,
            stdout: JSON.stringify({ content: "OCR content", method: "paddleocr_local" }),
        });
        mockPythonSpawnOnce({
            code: 1,
            stderr: "classification failed",
        });

        const form = new FormData();
        form.append("file", new File(["pdf-bytes"], "classification.pdf", { type: "application/pdf" }));

        const req = new Request("http://localhost/api/protocol/upload", {
            method: "POST",
            body: form,
        });

        const res = await POST(req as any);
        const body = await res.json();

        expect(res.status).toBe(200);
        expect(body.section_classification).toBeNull();
        expect(buildCohortIntentPayloadMock).toHaveBeenCalledWith(
            expect.objectContaining({
                sectionClassification: undefined,
            })
        );
    });

    it("uses remote Paddle service when configured and includes remote classification payload", async () => {
        process.env.PADDLEOCR_API_URL = "http://paddle-service:8091";
        process.env.PADDLEOCR_PROTOCOL_CLASSIFY_ENABLED = "true";

        requireAuthenticatedMock.mockResolvedValue({ user: { id: "user-4", email: "u4@example.com" } });
        saveFileMock.mockResolvedValue("/tmp/protocols/source.pdf");
        orchestratorProcessMock.mockResolvedValue({
            state: {
                title: "Remote Paddle PDF",
                description: "Remote paddle extraction",
                pico: null,
                methodsLog: [],
                qualityScore: 0.83,
                refinementCount: 0,
            },
            tasks: [],
            status: "completed",
        });
        buildCohortIntentPayloadMock.mockReturnValue({
            protocolId: "proto-remote",
            title: "Remote Paddle PDF",
            summary: "Remote paddle extraction",
            criteria: [],
            assumptions: [],
            unresolvedIssues: [],
            provenance: {
                extractionMethod: "paddleocr_remote",
                generatedAt: new Date().toISOString(),
            },
            confidence: {
                overall: 0.86,
                criteriaCoverage: 0.75,
            },
            sectionClassification: {
                method: "paddleocr_classify_heuristic",
                found: true,
                start_page: 1,
                end_page: 2,
                confidence: 0.9,
            },
        });
        upsertCohortIntentArtifactMock.mockResolvedValue({
            id: "cohort-intent-4",
            version: 1,
            updatedAt: "2026-06-19T00:00:00.000Z",
        });

        const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async (input: RequestInfo | URL) => {
            const url = String(input);
            if (url.includes("clinivisa.com")) {
                return new Response("not found", { status: 404 });
            }
            if (url.endsWith("/extract/v1/extract")) {
                return Response.json({ text: "remote extracted text", method: "paddleocr_remote" });
            }
            if (url.endsWith("/extract/v1/classify")) {
                return Response.json({
                    method: "paddleocr_classify_heuristic",
                    found: true,
                    start_page: 1,
                    end_page: 2,
                    confidence: 0.9,
                });
            }
            return new Response("unexpected", { status: 500 });
        });

        const form = new FormData();
        form.append("file", new File(["pdf-bytes"], "remote.pdf", { type: "application/pdf" }));

        const req = new Request("http://localhost/api/protocol/upload", {
            method: "POST",
            body: form,
        });

        const res = await POST(req as any);
        const body = await res.json();

        expect(res.status).toBe(200);
        expect(body.extraction_method).toBe("paddleocr_remote");
        expect(body.section_classification).toEqual(
            expect.objectContaining({
                method: "paddleocr_classify_heuristic",
                found: true,
            })
        );
        expect(buildCohortIntentPayloadMock).toHaveBeenCalledWith(
            expect.objectContaining({
                extractionMethod: "paddleocr_remote",
                sourcePreview: "remote extracted text",
                sectionClassification: expect.objectContaining({ method: "paddleocr_classify_heuristic" }),
            })
        );
        expect(spawnMock).not.toHaveBeenCalled();
        expect(fetchMock).toHaveBeenCalled();
    });
});
