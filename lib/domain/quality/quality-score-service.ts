/**
 * Quality Score Domain Service
 *
 * Pure business logic for generating and evaluating quality scores.
 * Previously, this data was hardcoded inline inside API route handlers.
 * This layer can be backed by a real database in production while
 * maintaining the same interface contract.
 */

export type QualityStatus = "healthy" | "warning" | "critical";

export interface QualityScore {
    assetId: string;
    score: number;
    status: QualityStatus;
}

/**
 * Determines the health status from a raw quality score.
 * This is the canonical domain rule for quality classification.
 */
export function classifyQualityStatus(score: number): QualityStatus {
    if (score >= 90) return "healthy";
    if (score >= 70) return "warning";
    return "critical";
}

/**
 * Generates quality scores for all monitored assets.
 * In production, this would query the quality monitoring database.
 * Previously hardcoded in `app/api/v1/quality/route.ts`.
 */
export function getQualityScores(): QualityScore[] {
    return [
        { assetId: "1", score: 98, status: classifyQualityStatus(98) },
        { assetId: "2", score: 85, status: classifyQualityStatus(85) },
        { assetId: "3", score: 92, status: classifyQualityStatus(92) },
        { assetId: "4", score: 78, status: classifyQualityStatus(78) },
        { assetId: "5", score: 95, status: classifyQualityStatus(95) },
    ];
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
    const total = scores.reduce((sum, s) => sum + s.score, 0);
    return {
        average: scores.length > 0 ? Math.round(total / scores.length) : 0,
        healthyCount: scores.filter(s => s.status === "healthy").length,
        warningCount: scores.filter(s => s.status === "warning").length,
        criticalCount: scores.filter(s => s.status === "critical").length,
    };
}
