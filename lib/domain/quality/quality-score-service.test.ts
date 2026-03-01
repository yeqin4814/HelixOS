import { describe, it, expect } from "vitest";
import {
    classifyQualityStatus,
    getQualityScores,
    calculateAggregateScore,
} from "./quality-score-service";
import { QualityScoreValue } from "../shared/value-objects";

describe("Quality Score Domain Service", () => {
    describe("classifyQualityStatus", () => {
        it("classifies scores >= 90 as healthy", () => {
            expect(classifyQualityStatus(QualityScoreValue.from(90))).toBe("healthy");
            expect(classifyQualityStatus(QualityScoreValue.from(100))).toBe("healthy");
        });

        it("classifies scores 70-89 as warning", () => {
            expect(classifyQualityStatus(QualityScoreValue.from(70))).toBe("warning");
            expect(classifyQualityStatus(QualityScoreValue.from(89))).toBe("warning");
        });

        it("classifies scores < 70 as critical", () => {
            expect(classifyQualityStatus(QualityScoreValue.from(69))).toBe("critical");
            expect(classifyQualityStatus(QualityScoreValue.from(0))).toBe("critical");
        });
    });

    describe("getQualityScores", () => {
        it("returns an array of quality scores", () => {
            const scores = getQualityScores();
            expect(scores.length).toBeGreaterThan(0);
            scores.forEach(s => {
                expect(s).toHaveProperty("assetId");
                expect(s).toHaveProperty("scoreValue");
                expect(s).toHaveProperty("status");
            });
        });

        it("generates consistent statuses from scores", () => {
            const scores = getQualityScores();
            scores.forEach(s => {
                expect(s.status).toBe(classifyQualityStatus(s.scoreValue));
            });
        });
    });

    describe("calculateAggregateScore", () => {
        it("calculates correct aggregate statistics", () => {
            const scores = getQualityScores();
            const agg = calculateAggregateScore(scores);
            expect(agg.average).toBeGreaterThan(0);
            expect(agg.healthyCount + agg.warningCount + agg.criticalCount).toBe(scores.length);
        });

        it("handles empty array gracefully", () => {
            const agg = calculateAggregateScore([]);
            expect(agg.average).toBe(0);
            expect(agg.healthyCount).toBe(0);
        });
    });
});
