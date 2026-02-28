/**
 * Fit Score Domain Service
 *
 * Pure business logic for calculating dataset Fitness-for-Purpose scores.
 * No React, no UI, no side-effects — testable with plain unit tests.
 *
 * Domain Rule: A dataset's fitness score and verdict are derived from its
 * risk level, which itself is an aggregation of quality dimensions
 * (timeliness, completeness, bias, granularity).
 */

export type RiskLevel = "High" | "Medium" | "Low";
export type FitVerdict = "FIT" | "CONDITIONAL" | "UNFIT";

export interface FitScoreResult {
    score: number;
    verdict: FitVerdict;
}

/**
 * Calculates the fit score and verdict from a dataset's risk level.
 *
 * This is the canonical domain rule that was previously embedded inline
 * inside `app/quality/fit-assessment/page.tsx` as ternary chains.
 */
export function calculateFitScore(riskLevel: RiskLevel): FitScoreResult {
    switch (riskLevel) {
        case "High":
            return { score: 45, verdict: "UNFIT" };
        case "Medium":
            return { score: 75, verdict: "CONDITIONAL" };
        case "Low":
            return { score: 92, verdict: "FIT" };
        default: {
            // Exhaustiveness check — this should never be reached
            const _exhaustive: never = riskLevel;
            throw new Error(`Unknown risk level: ${_exhaustive}`);
        }
    }
}

/**
 * Determines the visual risk class for UI rendering.
 * Extracted so that components can call this function rather than
 * embedding business-level conditional logic in JSX templates.
 */
export function getRiskDisplayClass(riskLevel: RiskLevel): {
    bg: string;
    text: string;
    label: string;
} {
    switch (riskLevel) {
        case "High":
            return { bg: "bg-rose-600", text: "text-white", label: "High Risk" };
        case "Medium":
            return { bg: "bg-amber-500", text: "text-white", label: "Medium Risk" };
        case "Low":
            return { bg: "bg-emerald-600", text: "text-white", label: "Low Risk" };
    }
}
