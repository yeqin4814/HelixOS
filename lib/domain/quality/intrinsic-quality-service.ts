/**
 * Intrinsic Quality Index Domain Service
 *
 * Pure business logic for the Tier-1 intrinsic quality roll-up (M8 §3.1).
 * No React, no UI, no side-effects.
 *
 * Domain rules:
 * - Intrinsic quality is ABSOLUTE and dataset-scoped (one profile per dataset).
 * - The index is a weighted aggregate over MEASURED dimensions only. An
 *   unmeasured dimension is excluded from the roll-up — it is NEVER treated as
 *   a score of 0 (which would fabricate a quality verdict from missing data).
 * - Weights are configurable per data domain (EHR/claims/CRM weight dimensions
 *   differently); the contract is a per-domain weight profile (M8 §10 decision 2).
 */

import {
    INTRINSIC_DIMENSIONS,
    toScore,
    type IntrinsicDimension,
    type MeasurementState,
    type Score,
} from './kernel';

/** Relative weights per intrinsic dimension. Need not sum to 1 — normalized over measured dims. */
export type DomainWeights = Record<IntrinsicDimension, number>;

export type DataDomain = 'ehr' | 'claims' | 'crm';

/** Per-dimension input: a measured score, or explicitly unmeasured. */
export type IntrinsicDimensionInput =
    | { state: 'measured'; score: Score }
    | { state: 'unmeasured' };

export type IntrinsicProfileInput = Partial<Record<IntrinsicDimension, IntrinsicDimensionInput>>;

export interface IntrinsicIndexResult {
    /** Weighted index over measured dimensions, or null when nothing is measured. */
    index: Score | null;
    /** Dimensions that contributed to the index. */
    measuredDimensions: IntrinsicDimension[];
    /** Dimensions excluded because they are unmeasured (or absent). */
    unmeasuredDimensions: IntrinsicDimension[];
    /** True when at least one dimension was measured. */
    hasMeasurement: boolean;
}

const EQUAL = 1;

/**
 * Per-domain weight profiles (M8 §10 decision 2). Numbers are relative; the
 * index normalizes over whichever dimensions are actually measured. Tunable —
 * the stable contract is the shape (a weight per intrinsic dimension).
 */
export const DOMAIN_WEIGHTS: Record<DataDomain, DomainWeights> = {
    // EHR: timeliness + traceability weighted higher.
    ehr: {
        completeness: 1.2,
        accuracy: 1.2,
        validity: 1,
        uniqueness: 1,
        consistency: 1,
        timeliness: 1.5,
        traceability: 1.5,
        clarity: 1,
        availability: 1,
    },
    // Claims: completeness + consistency weighted higher.
    claims: {
        completeness: 1.5,
        accuracy: 1.2,
        validity: 1,
        uniqueness: 1.2,
        consistency: 1.5,
        timeliness: 1,
        traceability: 1,
        clarity: 1,
        availability: 1,
    },
    // CRM: clarity + availability weighted higher.
    crm: {
        completeness: 1,
        accuracy: 1,
        validity: 1,
        uniqueness: 1,
        consistency: 1,
        timeliness: 1,
        traceability: 1,
        clarity: 1.5,
        availability: 1.5,
    },
};

/** Equal-weight default for callers without a domain context. */
export const EQUAL_WEIGHTS: DomainWeights = INTRINSIC_DIMENSIONS.reduce((acc, dim) => {
    acc[dim] = EQUAL;
    return acc;
}, {} as DomainWeights);

export function getDomainWeights(domain: DataDomain): DomainWeights {
    return DOMAIN_WEIGHTS[domain];
}

/**
 * Computes the Intrinsic Quality Index as a weighted average over measured
 * dimensions only. Returns `index: null` with `hasMeasurement: false` when no
 * dimension is measured — callers must render an explicit "insufficient
 * measurement" state rather than a fabricated number.
 */
export function calculateIntrinsicIndex(
    profile: IntrinsicProfileInput,
    weights: DomainWeights = EQUAL_WEIGHTS,
): IntrinsicIndexResult {
    const measuredDimensions: IntrinsicDimension[] = [];
    const unmeasuredDimensions: IntrinsicDimension[] = [];

    let weightedSum = 0;
    let weightTotal = 0;

    for (const dim of INTRINSIC_DIMENSIONS) {
        const input = profile[dim];
        if (input && input.state === 'measured') {
            const w = weights[dim] ?? EQUAL;
            weightedSum += (input.score as number) * w;
            weightTotal += w;
            measuredDimensions.push(dim);
        } else {
            unmeasuredDimensions.push(dim);
        }
    }

    if (weightTotal === 0) {
        return {
            index: null,
            measuredDimensions,
            unmeasuredDimensions,
            hasMeasurement: false,
        };
    }

    return {
        index: toScore(weightedSum / weightTotal),
        measuredDimensions,
        unmeasuredDimensions,
        hasMeasurement: true,
    };
}

/** Narrowing helper for building inputs from a (score, state) pair. */
export function intrinsicInput(
    score: Score | undefined,
    state: MeasurementState | undefined,
): IntrinsicDimensionInput {
    if (state === 'measured' && score !== undefined) {
        return { state: 'measured', score };
    }
    return { state: 'unmeasured' };
}
