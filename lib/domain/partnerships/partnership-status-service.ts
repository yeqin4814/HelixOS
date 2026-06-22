/**
 * Partnership Status Domain Service
 *
 * Pure, deterministic banding of a numeric partnership-health score into a
 * status verdict. No React, no UI, no LLM.
 *
 * Loop-engineering verdict-boundary rule (M8 §5 / loop-engineering P10):
 * the agent (maker) produces the numeric score; this domain service (checker)
 * decides the Optimal/Growing/At-Risk status. The status must therefore be
 * derived here from the score — NEVER read back from the model's free-text
 * output, and NEVER mutated ad-hoc in the UI (the old `partnership-hub`
 * optimistic `status: 'Optimal', score: score + 5` mutation violated this).
 */

import type { VendorData } from '@/components/features/management/partnership/types';

export type PartnershipStatus = VendorData['status']; // 'Optimal' | 'Growing' | 'At-Risk'

/** Score ≥ this is `Optimal`. */
export const OPTIMAL_THRESHOLD = 90;
/** Score ≥ this (and below Optimal) is `Growing`; below this is `At-Risk`. */
export const GROWING_THRESHOLD = 70;

/**
 * Bands a numeric partnership-health score (0–100) into a deterministic
 * status. Pure function — same input always yields the same verdict.
 */
export function bandPartnershipStatus(score: number): PartnershipStatus {
    if (score >= OPTIMAL_THRESHOLD) return 'Optimal';
    if (score >= GROWING_THRESHOLD) return 'Growing';
    return 'At-Risk';
}
