import { describe, it, expect } from 'vitest';
import {
    calculateFitScore,
    type FitContext,
} from '@/lib/domain/quality/fit-score-service';
import { toScore, type FitProfile } from '@/packages/core/agents/src/agentic-dqm/types';

function profile(overrides: Partial<FitProfile> = {}): FitProfile {
    return {
        cdeCoverage: toScore(90),
        longitudinalCoverage: toScore(90),
        granularityMatch: toScore(90),
        bias: toScore(90),
        regulatory: {
            frameId: 'fda-rwe',
            minimumIntrinsicIndex: toScore(80),
            mandatoryRequirements: [
                { id: 'traceability', label: 'Full lineage', satisfied: true },
            ],
        },
        ...overrides,
    };
}

const measured = (n: number): FitContext => ({ intrinsicIndex: toScore(n) });

describe('calculateFitScore — Phase 0f FitProfile path', () => {
    it('returns FIT when all factors high, intrinsic clears the minimum, no gate tripped', () => {
        const result = calculateFitScore(profile(), measured(92));
        expect(result.verdict).toBe('FIT');
        expect(result.gateReason).toBeUndefined();
    });

    it('HARD GATE: any unmet mandatory regulatory requirement forces UNFIT regardless of scores', () => {
        const result = calculateFitScore(
            profile({
                regulatory: {
                    frameId: 'fda-rwe',
                    minimumIntrinsicIndex: toScore(80),
                    mandatoryRequirements: [
                        { id: 'audit-trail', label: 'Immutable audit log', satisfied: false },
                    ],
                },
            }),
            measured(99),
        );
        expect(result.verdict).toBe('UNFIT');
        expect(result.gateReason).toContain('audit-trail');
    });

    it('decisive insight: high intrinsic index can still be UNFIT when fit factors are poor', () => {
        // Excellent dataset (intrinsic 95) but lacking the follow-up window a
        // survival endpoint needs → longitudinalCoverage low → UNFIT.
        const result = calculateFitScore(
            profile({ longitudinalCoverage: toScore(10), cdeCoverage: toScore(40) }),
            measured(95),
        );
        expect(result.verdict).toBe('UNFIT');
        expect(result.gateReason).toBeUndefined(); // banded, not gated
    });

    it('HARD GATE: unmeasured intrinsic quality cannot be certified FIT', () => {
        const result = calculateFitScore(profile(), { intrinsicIndex: null });
        expect(result.verdict).toBe('UNFIT');
        expect(result.gateReason).toContain('not yet measured');
    });

    it('HARD GATE: intrinsic index below the regulatory minimum forces UNFIT', () => {
        const result = calculateFitScore(profile(), measured(70)); // min is 80
        expect(result.verdict).toBe('UNFIT');
        expect(result.gateReason).toContain('below regulatory minimum');
    });

    it('returns CONDITIONAL in the middle band when no gate trips', () => {
        const result = calculateFitScore(
            profile({
                cdeCoverage: toScore(70),
                longitudinalCoverage: toScore(70),
                granularityMatch: toScore(70),
                bias: toScore(70),
            }),
            measured(85),
        );
        expect(result.verdict).toBe('CONDITIONAL');
    });

    it('REGRESSION: legacy risk-level overload still returns frozen thresholds', () => {
        expect(calculateFitScore('High')).toEqual({ score: 45, verdict: 'UNFIT' });
        expect(calculateFitScore('Medium')).toEqual({ score: 75, verdict: 'CONDITIONAL' });
        expect(calculateFitScore('Low')).toEqual({ score: 92, verdict: 'FIT' });
    });

    it('empty mandatoryRequirements (the only shape the UI produces today) does NOT trip the gate', () => {
        const result = calculateFitScore(
            profile({
                regulatory: {
                    frameId: 'internal-sop',
                    minimumIntrinsicIndex: toScore(70),
                    mandatoryRequirements: [],
                },
            }),
            measured(85),
        );
        expect(result.verdict).toBe('FIT');
        expect(result.gateReason).toBeUndefined();
    });

    it('clamps the gated score: unmet mandatory caps at 40, intrinsic gates cap at 50', () => {
        const unmet = calculateFitScore(
            profile({
                regulatory: {
                    frameId: 'fda-rwe',
                    minimumIntrinsicIndex: toScore(80),
                    mandatoryRequirements: [{ id: 'x', label: 'x', satisfied: false }],
                },
            }),
            measured(99),
        );
        expect(unmet.score).toBeLessThanOrEqual(40);

        const unmeasured = calculateFitScore(profile(), { intrinsicIndex: null });
        expect(unmeasured.score).toBeLessThanOrEqual(50);

        const belowMin = calculateFitScore(profile(), measured(70));
        expect(belowMin.score).toBeLessThanOrEqual(50);
    });

    it('band boundaries: raw exactly 85 is FIT, exactly 60 is CONDITIONAL, just below 60 is UNFIT', () => {
        const at85 = calculateFitScore(
            profile({ cdeCoverage: toScore(85), longitudinalCoverage: toScore(85), granularityMatch: toScore(85), bias: toScore(85) }),
            measured(85),
        );
        expect(at85.verdict).toBe('FIT');

        const at60 = calculateFitScore(
            profile({ cdeCoverage: toScore(60), longitudinalCoverage: toScore(60), granularityMatch: toScore(60), bias: toScore(60) }),
            measured(85),
        );
        expect(at60.verdict).toBe('CONDITIONAL');

        const below60 = calculateFitScore(
            profile({ cdeCoverage: toScore(59), longitudinalCoverage: toScore(59), granularityMatch: toScore(59), bias: toScore(59) }),
            measured(85),
        );
        expect(below60.verdict).toBe('UNFIT');
    });
});
