import { describe, it, expect } from "vitest";
import {
    calculateFitScore,
    getRiskDisplayClass,
    type RiskLevel,
} from "./fit-score-service";

describe("Fit Score Domain Service", () => {
    describe("calculateFitScore", () => {
        it("returns UNFIT with score 45 for High risk", () => {
            const result = calculateFitScore("High");
            expect(result.score).toBe(45);
            expect(result.verdict).toBe("UNFIT");
        });

        it("returns CONDITIONAL with score 75 for Medium risk", () => {
            const result = calculateFitScore("Medium");
            expect(result.score).toBe(75);
            expect(result.verdict).toBe("CONDITIONAL");
        });

        it("returns FIT with score 92 for Low risk", () => {
            const result = calculateFitScore("Low");
            expect(result.score).toBe(92);
            expect(result.verdict).toBe("FIT");
        });
    });

    describe("getRiskDisplayClass", () => {
        it("returns rose classes for High risk", () => {
            const result = getRiskDisplayClass("High");
            expect(result.bg).toContain("rose");
            expect(result.label).toBe("High Risk");
        });

        it("returns amber classes for Medium risk", () => {
            const result = getRiskDisplayClass("Medium");
            expect(result.bg).toContain("amber");
            expect(result.label).toBe("Medium Risk");
        });

        it("returns emerald classes for Low risk", () => {
            const result = getRiskDisplayClass("Low");
            expect(result.bg).toContain("emerald");
            expect(result.label).toBe("Low Risk");
        });
    });
});
