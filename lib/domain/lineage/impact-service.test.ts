import { describe, it, expect } from "vitest";
import {
    generateImpactReport,
    getDownstreamBreaches,
    classifyImpactSeverity,
    shouldBlockChange,
} from "./impact-service";

describe("Impact Analysis Domain Service", () => {
    describe("generateImpactReport", () => {
        it("returns a valid impact report structure", () => {
            const report = generateImpactReport("asset-123");
            expect(report.targetAsset).toBe("Oncology_Gold_Standard");
            expect(report.blastRadius).toBeGreaterThan(0);
            expect(report.affectedMarkets).toContain("US");
            expect(report.riskLevel).toBe("High");
        });
    });

    describe("getDownstreamBreaches", () => {
        it("returns impact items with valid risk levels", () => {
            const items = getDownstreamBreaches("asset-123");
            expect(items.length).toBeGreaterThan(0);
            items.forEach(item => {
                expect(["Critical", "High", "Medium", "Low"]).toContain(item.risk);
            });
        });
    });

    describe("classifyImpactSeverity", () => {
        it("correctly counts items at each risk tier", () => {
            const items = getDownstreamBreaches("asset-123");
            const severity = classifyImpactSeverity(items);
            expect(severity.Critical).toBe(2);
            expect(severity.High).toBe(1);
            expect(severity.Medium).toBe(1);
            expect(severity.Low).toBe(0);
        });
    });

    describe("shouldBlockChange", () => {
        it("blocks changes with 2+ critical failures", () => {
            const report = generateImpactReport("asset-123");
            const items = getDownstreamBreaches("asset-123");
            const result = shouldBlockChange(report, items);
            expect(result.blocked).toBe(true);
            expect(result.reason).toContain("critical");
        });

        it("allows changes within safe parameters", () => {
            const report = { ...generateImpactReport("x"), blastRadius: 5 };
            const safeItems = [
                { id: "1", asset: "A", type: "T", impact: "None", risk: "Low" as const },
            ];
            const result = shouldBlockChange(report, safeItems);
            expect(result.blocked).toBe(false);
        });
    });
});
