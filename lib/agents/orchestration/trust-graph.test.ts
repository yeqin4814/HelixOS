import { describe, it, expect, vi } from "vitest";
import { calculateNode } from "./trust-graph";

// Mock logger to avoid noise
vi.mock("../voltagent-config", async () => {
    const actual = await vi.importActual("../voltagent-config") as any;
    return {
        ...actual,
        logger: {
            info: vi.fn(),
            error: vi.fn(),
            warn: vi.fn(),
            debug: vi.fn(),
        }
    };
});

describe("Trust Orchestration Logic (calculateNode)", () => {
    it("should correctly compute aggregate score and counts for mixed model statuses", async () => {
        const mockState = {
            messages: [],
            requestId: "test-req",
            models: [
                { id: "M1", complianceStatus: "Compliant", riskLevel: "Low" },
                { id: "M2", complianceStatus: "Compliant", riskLevel: "Medium" },
                { id: "M3", complianceStatus: "Non-Compliant", riskLevel: "High" },
                { id: "M4", complianceStatus: "Non-Compliant", riskLevel: "High" }
            ],
            results: {},
            auditTrail: [],
            status: 'processing' as const
        };

        const result = await calculateNode(mockState as any);
        
        // Assertions:
        // 50% compliant (2/4)
        expect(result.results.aggregateScore).toBe(50);
        expect(result.results.compliantCount).toBe(2);
        expect(result.results.nonCompliantCount).toBe(2);
        expect(result.results.activeRisks).toBe(2); // High risk models
    });

    it("should handle the edge case of 0 models gracefully", async () => {
        const mockState = {
            messages: [],
            requestId: "test-req",
            models: [],
            results: {},
            auditTrail: [],
            status: 'processing' as const
        };

        const result = await calculateNode(mockState as any);
        
        expect(result.results.aggregateScore).toBe(100); // Default to 100 if no models
        expect(result.results.compliantCount).toBe(0);
        expect(result.results.activeRisks).toBe(0);
    });

    it("should handle 100% compliant fleet", async () => {
        const mockState = {
            messages: [],
            requestId: "test-req",
            models: [
                { id: "M1", complianceStatus: "Compliant", riskLevel: "Low" },
                { id: "M2", complianceStatus: "Compliant", riskLevel: "Low" }
            ],
            results: {},
            auditTrail: [],
            status: 'processing' as const
        };

        const result = await calculateNode(mockState as any);
        
        expect(result.results.aggregateScore).toBe(100);
        expect(result.results.activeRisks).toBe(0);
    });
});
