/**
 * Quality Domain Kernel
 *
 * The canonical home for the quality value-object primitives — branded scores,
 * intrinsic dimensions, and the two-tier fit/regulatory shapes. These are pure
 * domain concepts with no dependency on the agents runtime.
 *
 * Dependency direction (reviewer finding M1): the quality DOMAIN owns these
 * primitives; the agents package (`agentic-dqm/types`) re-exports them for its
 * own consumers. So `lib/domain/quality/*` imports from this kernel — it no
 * longer reaches "up" into `packages/core/agents`. Nothing here imports from the
 * agents package, keeping the kernel a dependency-free leaf.
 */

/**
 * Branded Types for Domain Concepts
 */
export type Score = number & { readonly __brand: unique symbol };
export type DatasetId = string & { readonly __brand: unique symbol };

export function toScore(n: number): Score {
    return Math.max(0, Math.min(100, n)) as Score;
}

export function toDatasetId(s: string): DatasetId {
    return s as DatasetId;
}

/**
 * M8 Phase 0a — Two-tier quality model.
 *
 * Tier 1 intrinsic dimensions are absolute and dataset-scoped. Each is scored
 * 0–100 (branded `Score`). A dimension may be `unmeasured` — distinct from a
 * measured score of 0 — so the Intrinsic Index can roll up over measured
 * dimensions only and never fabricate a number.
 */
export type MeasurementState = 'measured' | 'unmeasured';

export type IntrinsicDimension =
    | 'completeness'
    | 'accuracy'
    | 'validity'
    | 'uniqueness'
    | 'consistency'
    | 'timeliness'
    | 'traceability'
    | 'clarity'
    | 'availability';

export const INTRINSIC_DIMENSIONS: readonly IntrinsicDimension[] = [
    'completeness',
    'accuracy',
    'validity',
    'uniqueness',
    'consistency',
    'timeliness',
    'traceability',
    'clarity',
    'availability',
] as const;

/**
 * M8 Phase 0b — Tier 2 fit-for-purpose profile.
 *
 * Fitness is RELATIVE and use-case-scoped: a dataset has one intrinsic profile
 * (Tier 1) but many fit verdicts, one per use case. These factors are computed
 * only when a dataset is paired with a use case.
 *
 * The regulatory factor is a deterministic HARD GATE (see `RegulatoryProfile`):
 * any unmet mandatory requirement forces `UNFIT` regardless of the other scores.
 * It is never decided by an agent (M8 §5 verdict-boundary rule).
 */
export interface FitProfile {
    /** Critical Data Element coverage for THIS use case (0–100). */
    cdeCoverage: Score;
    /** Sufficiency of follow-up window / observation density (0–100). */
    longitudinalCoverage: Score;
    /** How well the dataset grain matches the use case's required grain (0–100). */
    granularityMatch: Score;
    /** Representational bias for the target population (0–100; higher = less biased). */
    bias: Score;
    /** Regulatory frame the fitness verdict is gated against. */
    regulatory: RegulatoryProfile;
}

/**
 * Deterministic regulatory gate input. Resolved from a small configurable
 * registry (see `regulatory-registry.ts`: FDA RWE, EMA, internal SOP to start).
 */
export interface RegulatoryProfile {
    /** Registry id of the governing frame, e.g. 'fda-rwe' | 'ema' | 'internal-sop'. */
    frameId: string;
    /** Minimum intrinsic index the frame requires before fitness can be FIT/CONDITIONAL. */
    minimumIntrinsicIndex: Score;
    /**
     * Mandatory requirements that act as hard gates. Any entry with
     * `satisfied: false` forces an UNFIT verdict.
     */
    mandatoryRequirements: ReadonlyArray<{
        id: string;
        label: string;
        satisfied: boolean;
    }>;
}
