import { describe, it, expect } from 'vitest';
import {
    bandQualityStatus,
    PASS_THRESHOLD,
    WARN_THRESHOLD,
} from '@/lib/domain/quality/quality-status-service';
import { toScore } from '@/packages/core/agents/src/agentic-dqm/types';

describe('quality-status-service — Phase 1 verdict-boundary', () => {
    it('bands score >= 80 as pass', () => {
        expect(bandQualityStatus(toScore(80))).toBe('pass');
        expect(bandQualityStatus(toScore(95))).toBe('pass');
    });

    it('bands 60 <= score < 80 as warn', () => {
        expect(bandQualityStatus(toScore(60))).toBe('warn');
        expect(bandQualityStatus(toScore(79))).toBe('warn');
    });

    it('bands score < 60 as fail', () => {
        expect(bandQualityStatus(toScore(59))).toBe('fail');
        expect(bandQualityStatus(toScore(0))).toBe('fail');
    });

    it('exposes the thresholds as constants', () => {
        expect(PASS_THRESHOLD).toBe(80);
        expect(WARN_THRESHOLD).toBe(60);
    });
});
