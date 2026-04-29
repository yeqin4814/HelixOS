import { describe, it, expect, vi, beforeEach } from "vitest";
import { GET, POST } from "@/app/api/evidence/studies/route";
import { GET as GET_BY_ID, PATCH as PATCH_BY_ID } from "@/app/api/evidence/studies/[id]/route";
import { POST as POST_GATE } from "@/app/api/evidence/studies/[id]/gate/route";
// Special case: we don't import the pushback route yet because we did not export handles if they use cookies/headers.
// But as exported functions, we can.

// Mock dependencies from the new domain package
vi.mock("@helix/evidence-center/server", () => ({
    getEvidenceStudiesFromDB: vi.fn(),
    getEvidenceStudyByIdFromDB: vi.fn(),
    upsertEvidenceStudyInDB: vi.fn(),
    // Include old ones as well
    getWorkflowStudiesFromDB: vi.fn(),
    upsertWorkflowStudyInDB: vi.fn(),
    createDefaultEvidenceStudy: vi.fn().mockImplementation((id, title, origin) => ({
        id,
        title,
        origin,
        stage: "intake",
        gateChecks: {
            intake: { requiredArtifacts: ["pico"], completedChecks: [], lockedReason: null }
        }
    }))
}));

vi.mock("@/lib/api/route-security", () => ({
    requireRole: vi.fn().mockResolvedValue({}),
}));

// Mock Next.js related parts if needed
vi.mock("next/server", () => ({
    NextResponse: {
        json: vi.fn().mockImplementation((data, init) => ({
            json: async () => data,
            status: init?.status || 200,
        }))
    }
}));

import { getEvidenceStudiesFromDB, getEvidenceStudyByIdFromDB, upsertEvidenceStudyInDB } from "@helix/evidence-center/server";

describe("Evidence Study API Contracts", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("should list unified studies (GET /api/evidence/studies)", async () => {
        const mockStudies = [{ id: "1", title: "Study 1", origin: "wizard" }];
        (getEvidenceStudiesFromDB as any).mockResolvedValue(mockStudies);
        
        const req = new Request("http://localhost/api/evidence/studies");
        const res = await GET(req);
        const data = await res.json();
        
        expect(data.studies).toEqual(mockStudies);
    });

    it("should create a wizard-first RWE study (POST /api/evidence/studies)", async () => {
        const req = new Request("http://localhost/api/evidence/studies", {
            method: "POST",
            body: JSON.stringify({ title: "New Wizard Study" })
        });
        
        (upsertEvidenceStudyInDB as any).mockImplementation((s: any) => Promise.resolve(s));
        
        const res = await POST(req);
        const data = await res.json();
        
        expect(data.study.title).toBe("New Wizard Study");
        expect(data.study.origin).toBe("wizard");
        expect(data.study.stage).toBe("intake");
    });

    it("should return 404 if study not found (GET /api/evidence/studies/[id])", async () => {
        (getEvidenceStudyByIdFromDB as any).mockResolvedValue(null);
        
        const res = await GET_BY_ID(new Request("http://localhost"), { params: Promise.resolve({ id: "none" }) });
        expect(res.status).toBe(404);
    });

    it("should refuse gate progression when required artifacts are missing (POST /api/evidence/studies/[id]/gate)", async () => {
        const mockStudy = {
            id: "1",
            stage: "intake",
            gateChecks: {
                intake: { requiredArtifacts: ["pico"], completedChecks: [], lockedReason: null }
            }
        };
        (getEvidenceStudyByIdFromDB as any).mockResolvedValue(mockStudy);
        
        const req = new Request("http://localhost", {
            method: "POST",
            body: JSON.stringify({ nextStage: "feasibility" })
        });
        
        const res = await POST_GATE(req, { params: Promise.resolve({ id: "1" }) });
        const data = await res.json();
        
        expect(res.status).toBe(403);
        expect(data.error).toMatch(/Missing required artifacts/);
    });

    it("should allow gate progression when all required artifacts exist (POST /api/evidence/studies/[id]/gate)", async () => {
        const mockStudy = {
            id: "1",
            stage: "intake",
            stageStatus: "in_progress",
            gateChecks: {
                intake: { requiredArtifacts: ["pico"], completedChecks: ["pico"], lockedReason: null },
                feasibility: { requiredArtifacts: [], completedChecks: [], lockedReason: "Intake gate not cleared" }
            }
        };
        (getEvidenceStudyByIdFromDB as any).mockResolvedValue(mockStudy);
        (upsertEvidenceStudyInDB as any).mockImplementation((s: any) => Promise.resolve(s));
        
        const req = new Request("http://localhost", {
            method: "POST",
            body: JSON.stringify({ nextStage: "feasibility" })
        });
        
        const res = await POST_GATE(req, { params: Promise.resolve({ id: "1" }) });
        const data = await res.json();
        
        expect(res.status).toBe(200);
        expect(data.study.stage).toBe("feasibility");
        expect(data.study.gateChecks.feasibility.lockedReason).toBeNull();
    });
});
