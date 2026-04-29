import { describe, it, expect } from "vitest";
import { EvidenceStudy } from "./types";

describe("EvidenceStudy Domain Model", () => {
    it("should support creating a new wizard-first RWE study", () => {
        const study: EvidenceStudy = {
            id: "study-1",
            title: "Wizard Study",
            description: "A study created via wizard",
            origin: "wizard",
            status: "active",
            stage: "intake",
            stageStatus: "in_progress",
            owner: "user-1",
            updatedAt: new Date().toISOString(),
            createdAt: new Date().toISOString(),
            artifacts: [],
            gateChecks: {
                intake: { requiredArtifacts: ["pico"], completedChecks: [], lockedReason: null }
            },
            provenance: {},
            pushback: {
                eligible: false,
                lastPushedAt: null
            }
        };

        expect(study.id).toBe("study-1");
        expect(study.origin).toBe("wizard");
        expect(study.stage).toBe("intake");
    });

    it("should support creating an imported protocol study", () => {
        const study: EvidenceStudy = {
            id: "study-2",
            title: "Imported Study",
            description: "A study imported from Protocol Engine",
            origin: "protocol_engine_import",
            linkedProtocolId: "proto-123",
            status: "active",
            stage: "intake",
            stageStatus: "completed",
            owner: "user-1",
            updatedAt: new Date().toISOString(),
            createdAt: new Date().toISOString(),
            artifacts: [
                { id: "art-1", type: "pico", name: "Imported PICO", uri: "pico://123", source: "imported" }
            ],
            gateChecks: {
                intake: { requiredArtifacts: ["pico"], completedChecks: ["pico"], lockedReason: null }
            },
            provenance: {
                "art-1": { type: "imported", sourceId: "proto-123", timestamp: new Date().toISOString() }
            },
            pushback: {
                eligible: true,
                lastImportedAt: new Date().toISOString(),
                lastPushedAt: null
            }
        };

        expect(study.origin).toBe("protocol_engine_import");
        expect(study.linkedProtocolId).toBe("proto-123");
        expect(study.artifacts.length).toBe(1);
    });
});
