/**
 * Quality Status Domain Service
 *
 * Pure, deterministic banding of a numeric intrinsic-quality score into a
 * status verdict. No React, no UI, no LLM.
 *
 * Loop-engineering verdict-boundary rule (M8 §5 / loop-engineering P10):
 * the LLM (maker) produces the numeric score; this domain service (checker)
 * decides the pass/warn/fail status. The status must therefore be derived
 * here from the score — NEVER read back from the model's free-text output.
 */

import { type Score } from './kernel';

export type QualityStatus = 'pass' | 'warn' | 'fail';

/** Score ≥ this is `pass`. */
export const PASS_THRESHOLD = 80;
/** Score ≥ this (and below pass) is `warn`; below this is `fail`. */
export const WARN_THRESHOLD = 60;

/**
 * Bands a numeric quality score (0–100) into a deterministic status.
 * Pure function — same input always yields the same verdict.
 */
export function bandQualityStatus(score: Score | number): QualityStatus {
    const n = score as number;
    if (n >= PASS_THRESHOLD) return 'pass';
    if (n >= WARN_THRESHOLD) return 'warn';
    return 'fail';
}
