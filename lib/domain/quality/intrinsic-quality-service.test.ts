import { describe, it, expect } from 'vitest';
import {
    calculateIntrinsicIndex,
    getDomainWeights,
    intrinsicInput,
    EQUAL_WEIGHTS,
    DOMAIN_WEIGHTS,
    type IntrinsicProfileInput,
} from '@/lib/domain/quality/intrinsic-quality-service';
import { toScore } from '@/packages/core/agents/src/agentic-dqm/types';

describe('intrinsic-quality-service — Phase 0e', () => {
    it('returns null index and hasMeasurement=false when nothing is measured', () => {
        const result = calculateIntrinsicIndex({}, EQUAL_WEIGHTS);
        expect(result.index).toBeNull();
        expect(result.hasMeasurement).toBe(false);
        expect(result.measuredDimensions).toEqual([]);
        expect(result.unmeasuredDimensions).toHaveLength(9);
    });

    it('NEVER treats an unmeasured dimension as zero (averages over measured only)', () => {
        // Only completeness measured at 80; if unmeasured dims counted as 0 the
        // index would be ~8.9, not 80.
        const profile: IntrinsicProfileInput = {
            completeness: { state: 'measured', score: toScore(80) },
        };
        const result = calculateIntrinsicIndex(profile, EQUAL_WEIGHTS);
        expect(result.index).toBe(80);
        expect(result.measuredDimensions).toEqual(['completeness']);
        expect(result.hasMeasurement).toBe(true);
    });

    it('distinguishes a measured score of 0 from unmeasured', () => {
        const profile: IntrinsicProfileInput = {
            completeness: { state: 'measured', score: toScore(0) },
            timeliness: { state: 'measured', score: toScore(100) },
            accuracy: { state: 'unmeasured' },
        };
        const result = calculateIntrinsicIndex(profile, EQUAL_WEIGHTS);
        // (0 + 100) / 2 = 50 — accuracy excluded entirely.
        expect(result.index).toBe(50);
        expect(result.measuredDimensions.sort()).toEqual(['completeness', 'timeliness']);
        expect(result.unmeasuredDimensions).toContain('accuracy');
    });

    it('applies domain weights (EHR weights timeliness + traceability higher)', () => {
        const profile: IntrinsicProfileInput = {
            timeliness: { state: 'measured', score: toScore(90) },
            completeness: { state: 'measured', score: toScore(60) },
        };
        const ehr = calculateIntrinsicIndex(profile, getDomainWeights('ehr'));
        // EHR: timeliness weight 1.5, completeness 1.2 → (90*1.5 + 60*1.2) / 2.7 = 76.67
        expect(ehr.index).toBeCloseTo(76.67, 1);

        const equal = calculateIntrinsicIndex(profile, EQUAL_WEIGHTS);
        // Equal: (90 + 60) / 2 = 75
        expect(equal.index).toBe(75);
        // The higher timeliness weight pulls the EHR index above the equal-weight one.
        expect(ehr.index! as number).toBeGreaterThan(equal.index! as number);
    });

    it('ships three named domain weight profiles', () => {
        expect(Object.keys(DOMAIN_WEIGHTS).sort()).toEqual(['claims', 'crm', 'ehr']);
    });

    it('intrinsicInput coerces missing score/state to unmeasured', () => {
        expect(intrinsicInput(undefined, 'measured')).toEqual({ state: 'unmeasured' });
        expect(intrinsicInput(toScore(50), undefined)).toEqual({ state: 'unmeasured' });
        expect(intrinsicInput(toScore(50), 'measured')).toEqual({ state: 'measured', score: 50 });
    });
});
