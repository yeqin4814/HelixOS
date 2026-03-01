import { AssetId, QualityScoreValue } from "../shared/value-objects";

/**
 * Quality Score Domain Service
 *
 * Pure business logic for generating and evaluating quality scores.
 * Following SOLID: encapsulated logic for classification and aggregation.
 */

export type QualityStatus = "healthy" | "warning" | "critical";

export interface QualityScore {
    assetId: AssetId;
    scoreValue: QualityScoreValue;
    status: QualityStatus;
}

/**
 * Determines the health status from a domain value object.
 * This is the canonical domain rule for quality classification.
 */
export function classifyQualityStatus(score: QualityScoreValue): QualityStatus {
    const rawValue = score.valueOf();
    if (rawValue >= 90) return "healthy";
    if (rawValue >= 70) return "warning";
    return "critical";
}

/**
 * Generates quality scores for all monitored assets.
 */
export function getQualityScores(): QualityScore[] {
    const data = [
        { id: "1", score: 98 },
        { id: "2", score: 85 },
        { id: "3", score: 92 },
        { id: "4", score: 78 },
        { id: "5", score: 95 },
    ];

    return data.map(d => {
        const scoreValue = QualityScoreValue.from(d.score);
        return {
            assetId: new AssetId(d.id),
            scoreValue,
            status: classifyQualityStatus(scoreValue)
        };
    });
}

/**
 * Calculates the aggregate quality score for a portfolio of assets.
 */
export function calculateAggregateScore(scores: QualityScore[]): {
    average: number;
    healthyCount: number;
    warningCount: number;
    criticalCount: number;
} {
    if (scores.length === 0) {
        return { average: 0, healthyCount: 0, warningCount: 0, criticalCount: 0 };
    }

    const total = scores.reduce((sum, s) => sum + s.scoreValue.valueOf(), 0);
    return {
        average: Math.round(total / scores.length),
        healthyCount: scores.filter(s => s.status === "healthy").length,
        warningCount: scores.filter(s => s.status === "warning").length,
        criticalCount: scores.filter(s => s.status === "critical").length,
    };
}
