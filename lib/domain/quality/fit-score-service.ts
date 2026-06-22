/**
 * Fit Score Domain Service
 *
 * Pure business logic for calculating dataset Fitness-for-Purpose scores.
 * No React, no UI, no side-effects — testable with plain unit tests.
 *
 * Domain Rule: fitness is RELATIVE and use-case-scoped (M8 §3.2). It is derived
 * from a use case's `FitProfile` (CDE coverage, longitudinal coverage, granularity
 * match, bias) gated by a deterministic regulatory frame. The legacy risk-level
 * path is preserved via overload with FROZEN thresholds during migration.
 */

import type { FitProfile, Score } from './kernel';

export type RiskLevel = "High" | "Medium" | "Low";
export type FitVerdict = "FIT" | "CONDITIONAL" | "UNFIT";

export interface FitScoreResult {
    score: number;
    verdict: FitVerdict;
    /** Present only when a deterministic gate forced the verdict (regulatory/measurement). */
    gateReason?: string;
}

/**
 * Use-case context for the FitProfile-based verdict. `intrinsicIndex` is the
 * dataset's Tier-1 Intrinsic Quality Index (null when not yet measured).
 */
export interface FitContext {
    intrinsicIndex: Score | null;
}

// Verdict bands for the FitProfile path. Distinct from the legacy frozen
// thresholds, which remain the contract for the risk-level overload.
const FIT_BAND = 85;
const CONDITIONAL_BAND = 60;

/**
 * Legacy risk-level signature (FROZEN — guarded by fit-score-service.test.ts).
 */
export function calculateFitScore(riskLevel: RiskLevel): FitScoreResult;
/**
 * FitProfile signature — derives fitness from use-case fit factors with a
 * deterministic regulatory hard gate.
 */
export function calculateFitScore(profile: FitProfile, context: FitContext): FitScoreResult;
export function calculateFitScore(
    arg: RiskLevel | FitProfile,
    context?: FitContext,
): FitScoreResult {
    if (typeof arg === 'string') {
        return calculateFromRiskLevel(arg);
    }
    return calculateFromProfile(arg, context ?? { intrinsicIndex: null });
}

/**
 * Legacy path. Thresholds are FROZEN at 45/75/92 — do not change without
 * updating the back-compat regression test.
 */
function calculateFromRiskLevel(riskLevel: RiskLevel): FitScoreResult {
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
 * FitProfile path. The regulatory frame is a DETERMINISTIC hard gate computed
 * here in the domain service — never decided by an agent (M8 §5 verdict-boundary
 * rule). Realizes the decisive insight that a high-intrinsic dataset can still be
 * UNFIT (e.g. great EHR data lacking the follow-up window a survival endpoint needs).
 */
function calculateFromProfile(profile: FitProfile, ctx: FitContext): FitScoreResult {
    const raw =
        ((profile.cdeCoverage as number) +
            (profile.longitudinalCoverage as number) +
            (profile.granularityMatch as number) +
            (profile.bias as number)) /
        4;

    // Hard gate 1 — any unmet mandatory regulatory requirement forces UNFIT.
    const unmet = profile.regulatory.mandatoryRequirements.filter((r) => !r.satisfied);
    if (unmet.length > 0) {
        return {
            score: Math.min(Math.round(raw), 40),
            verdict: "UNFIT",
            gateReason: `Unmet mandatory regulatory requirement(s): ${unmet.map((r) => r.id).join(', ')}`,
        };
    }

    // Hard gate 2 — intrinsic quality must be measured and meet the frame minimum.
    if (ctx.intrinsicIndex === null) {
        return {
            score: Math.min(Math.round(raw), 50),
            verdict: "UNFIT",
            gateReason: "Intrinsic quality not yet measured — cannot certify fitness",
        };
    }
    if ((ctx.intrinsicIndex as number) < (profile.regulatory.minimumIntrinsicIndex as number)) {
        return {
            score: Math.min(Math.round(raw), 50),
            verdict: "UNFIT",
            gateReason: `Intrinsic index ${ctx.intrinsicIndex} below regulatory minimum ${profile.regulatory.minimumIntrinsicIndex}`,
        };
    }

    // No gate tripped — band the raw fit score.
    const verdict: FitVerdict = raw >= FIT_BAND ? "FIT" : raw >= CONDITIONAL_BAND ? "CONDITIONAL" : "UNFIT";
    return { score: Math.round(raw), verdict };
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
