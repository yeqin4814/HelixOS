import { describe, it, expect } from 'vitest';
import {
    INTRINSIC_DIMENSIONS,
    toScore,
    toDatasetId,
    type AssessmentResult,
    type IntrinsicDimension,
    type MeasurementState,
    type FitProfile,
} from '@/packages/core/agents/src/agentic-dqm/types';

/**
 * M8 Phase 0a — additive two-tier type contract.
 *
 * These tests guard the additive-only change: the new intrinsic dimensions and
 * measurement provenance are available, AND the existing 4-key shape still
 * compiles and works (regression). Phase 0b–0d will migrate consumers and then
 * remove `bias`/`granularity` from the intrinsic type.
 */
describe('AssessmentResult — Phase 0a additive intrinsic model', () => {
    it('exposes the nine intrinsic dimensions in canonical order', () => {
        expect(INTRINSIC_DIMENSIONS).toEqual([
            'completeness',
            'accuracy',
            'validity',
            'uniqueness',
            'consistency',
            'timeliness',
            'traceability',
            'clarity',
            'availability',
        ]);
        expect(INTRINSIC_DIMENSIONS).toHaveLength(9);
    });

    it('REGRESSION: the intrinsic-only dimensionScores shape constructs (post Phase 0d)', () => {
        // After Phase 0d, dimensionScores carries Tier-1 intrinsic dimensions only.
        const intrinsicOnly: AssessmentResult = {
            datasetId: toDatasetId('ds-legacy'),
            datasetName: 'Legacy EHR Extract',
            fitScore: toScore(92),
            verdict: 'FIT',
            dimensionScores: {
                timeliness: toScore(80),
                completeness: toScore(90),
            },
            reasoning: ['legacy path'],
            risks: [],
        };

        expect(intrinsicOnly.dimensionScores.timeliness).toBe(80);
        // New optional intrinsic keys are absent unless measured.
        expect(intrinsicOnly.dimensionScores.accuracy).toBeUndefined();
        expect(intrinsicOnly.measurementStates).toBeUndefined();
        // Fit concepts are no longer part of the intrinsic profile.
        expect(intrinsicOnly.fitProfile).toBeUndefined();
    });

    it('accepts the additive intrinsic dimensions plus measurement provenance', () => {
        const enriched: AssessmentResult = {
            datasetId: toDatasetId('ds-enriched'),
            datasetName: 'Claims 2024',
            fitScore: toScore(75),
            verdict: 'CONDITIONAL',
            dimensionScores: {
                timeliness: toScore(80),
                completeness: toScore(90),
                accuracy: toScore(88),
                validity: toScore(95),
                // uniqueness / consistency / traceability / clarity / availability
                // intentionally omitted to model "not yet measured".
            },
            measurementStates: {
                completeness: 'measured',
                timeliness: 'measured',
                accuracy: 'measured',
                validity: 'measured',
                uniqueness: 'unmeasured',
                consistency: 'unmeasured',
                traceability: 'unmeasured',
                clarity: 'unmeasured',
                availability: 'unmeasured',
            },
            reasoning: ['enriched path'],
            risks: [],
        };

        expect(enriched.dimensionScores.accuracy).toBe(88);
        expect(enriched.measurementStates?.uniqueness).toBe('unmeasured');
    });

    it('distinguishes unmeasured from a measured score of zero', () => {
        // An unmeasured dimension has no score entry; a measured-zero dimension
        // has score 0 with state 'measured'. The Intrinsic Index (Phase 0e)
        // must treat these differently.
        const dim: IntrinsicDimension = 'uniqueness';
        const state: MeasurementState = 'unmeasured';

        const scores: AssessmentResult['dimensionScores'] = {
            timeliness: toScore(80),
            completeness: toScore(0), // genuinely measured at zero
        };
        const states: NonNullable<AssessmentResult['measurementStates']> = {
            completeness: 'measured',
            [dim]: state,
        };

        expect(scores.completeness).toBe(0);
        expect(states.completeness).toBe('measured');
        expect(states.uniqueness).toBe('unmeasured');
        expect(scores.uniqueness).toBeUndefined();
    });
});

describe('FitProfile — Phase 0b Tier 2 fit-for-purpose contract', () => {
    const baseProfile: FitProfile = {
        cdeCoverage: toScore(88),
        longitudinalCoverage: toScore(40),
        granularityMatch: toScore(95),
        bias: toScore(70),
        regulatory: {
            frameId: 'fda-rwe',
            minimumIntrinsicIndex: toScore(80),
            mandatoryRequirements: [
                { id: 'traceability', label: 'Full column lineage', satisfied: true },
                { id: 'audit-trail', label: 'Immutable audit log', satisfied: true },
            ],
        },
    };

    it('carries the four fit factors plus a regulatory gate', () => {
        expect(baseProfile.cdeCoverage).toBe(88);
        expect(baseProfile.longitudinalCoverage).toBe(40);
        expect(baseProfile.granularityMatch).toBe(95);
        expect(baseProfile.bias).toBe(70);
        expect(baseProfile.regulatory.frameId).toBe('fda-rwe');
    });

    it('models an unmet mandatory requirement as a hard-gate input', () => {
        // The verdict logic (Phase 0f) consumes this; here we assert the SHAPE
        // can express "a mandatory requirement is unmet" so the gate is data-driven,
        // never agent-decided.
        const gated: FitProfile = {
            ...baseProfile,
            regulatory: {
                ...baseProfile.regulatory,
                mandatoryRequirements: [
                    { id: 'traceability', label: 'Full column lineage', satisfied: false },
                ],
            },
        };
        const anyUnmet = gated.regulatory.mandatoryRequirements.some((r) => !r.satisfied);
        expect(anyUnmet).toBe(true);
    });
});

