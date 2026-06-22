import { describe, it, expect } from 'vitest';
import {
    bandPartnershipStatus,
    OPTIMAL_THRESHOLD,
    GROWING_THRESHOLD,
} from '@/lib/domain/partnerships/partnership-status-service';

describe('partnership-status-service — verdict-boundary banding', () => {
    it('bands score >= 90 as Optimal', () => {
        expect(bandPartnershipStatus(90)).toBe('Optimal');
        expect(bandPartnershipStatus(94)).toBe('Optimal');
        expect(bandPartnershipStatus(100)).toBe('Optimal');
    });

    it('bands 70 <= score < 90 as Growing', () => {
        expect(bandPartnershipStatus(70)).toBe('Growing');
        expect(bandPartnershipStatus(78)).toBe('Growing');
        expect(bandPartnershipStatus(89)).toBe('Growing');
    });

    it('bands score < 70 as At-Risk', () => {
        expect(bandPartnershipStatus(69)).toBe('At-Risk');
        expect(bandPartnershipStatus(65)).toBe('At-Risk');
        expect(bandPartnershipStatus(0)).toBe('At-Risk');
    });

    it('is deterministic at the exact band boundaries', () => {
        expect(bandPartnershipStatus(OPTIMAL_THRESHOLD)).toBe('Optimal');
        expect(bandPartnershipStatus(OPTIMAL_THRESHOLD - 1)).toBe('Growing');
        expect(bandPartnershipStatus(GROWING_THRESHOLD)).toBe('Growing');
        expect(bandPartnershipStatus(GROWING_THRESHOLD - 1)).toBe('At-Risk');
    });

    it('exposes the thresholds as constants', () => {
        expect(OPTIMAL_THRESHOLD).toBe(90);
        expect(GROWING_THRESHOLD).toBe(70);
    });
});
