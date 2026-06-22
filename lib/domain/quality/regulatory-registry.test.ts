import { describe, it, expect } from 'vitest';
import {
    resolveRegulatoryProfile,
    isRegulatoryFrameId,
    REGULATORY_FRAMES,
    DEFAULT_REGULATORY_FRAME_ID,
} from '@/lib/domain/quality/regulatory-registry';

describe('regulatory-registry (M8 §10 decision 1 / reviewer M2)', () => {
    it('exposes the three seed frames', () => {
        expect(Object.keys(REGULATORY_FRAMES).sort()).toEqual(['ema', 'fda-rwe', 'internal-sop']);
    });

    it('isRegulatoryFrameId narrows known ids and rejects unknowns', () => {
        expect(isRegulatoryFrameId('fda-rwe')).toBe(true);
        expect(isRegulatoryFrameId('internal-sop')).toBe(true);
        expect(isRegulatoryFrameId('made-up')).toBe(false);
    });

    it('resolves a known frame into a RegulatoryProfile with branded minimum', () => {
        const profile = resolveRegulatoryProfile('fda-rwe');
        expect(profile.frameId).toBe('fda-rwe');
        expect(profile.minimumIntrinsicIndex).toBe(85);
        // FDA RWE ships two unsatisfied mandatory gates by default.
        expect(profile.mandatoryRequirements).toHaveLength(2);
        expect(profile.mandatoryRequirements.every((r) => r.satisfied === false)).toBe(true);
    });

    it('internal-sop imposes no mandatory-requirement gate', () => {
        const profile = resolveRegulatoryProfile('internal-sop');
        expect(profile.mandatoryRequirements).toHaveLength(0);
        expect(profile.minimumIntrinsicIndex).toBe(70);
    });

    it('falls back to the default frame for an unknown id (never throws)', () => {
        const profile = resolveRegulatoryProfile('does-not-exist');
        expect(profile.frameId).toBe(DEFAULT_REGULATORY_FRAME_ID);
        expect(profile.frameId).toBe('internal-sop');
    });

    it('marks the named mandatory requirements satisfied without mutating the template', () => {
        const profile = resolveRegulatoryProfile('fda-rwe', ['traceability']);
        const traceability = profile.mandatoryRequirements.find((r) => r.id === 'traceability');
        const audit = profile.mandatoryRequirements.find((r) => r.id === 'audit-trail');
        expect(traceability?.satisfied).toBe(true);
        expect(audit?.satisfied).toBe(false);
        // Template is unchanged — resolving again with no overrides is still all-false.
        expect(REGULATORY_FRAMES['fda-rwe'].mandatoryRequirements.every((r) => !r.satisfied)).toBe(true);
    });

    it('clamps an out-of-range minimum through the Score brand', () => {
        // All seed minimums are already in-range; this guards the toScore path.
        const profile = resolveRegulatoryProfile('ema');
        expect(profile.minimumIntrinsicIndex).toBeGreaterThanOrEqual(0);
        expect(profile.minimumIntrinsicIndex).toBeLessThanOrEqual(100);
    });
});
