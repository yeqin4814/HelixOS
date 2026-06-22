import { describe, it, expect } from 'vitest';

/**
 * SLO Policy Tests for Evidence Center
 * 
 * Verifies that the SLO metadata contract is enforced.
 * Routes expose SLO classification so CI can audit compliance.
 * 
 * Based on Enterprise Readiness Plan - A1 (Reliability Contract)
 */

const BASE_URL = process.env.TEST_BASE_URL ?? 'http://localhost:3100';

describe('Evidence Center SLO Policy Contract', () => {
  describe('Health endpoints have SLO metadata', () => {
    it('GET /health/live returns X-SLO-Tier header', async () => {
      // SLO contract: every route must declare its service tier
      // Tier values: critical | standard | internal | batch
      const response = await fetch(`${BASE_URL}/api/evidence-center/health/live`);
      
      const tier = response.headers.get('X-SLO-Tier');
      expect(tier).toBeTruthy();
      expect(['critical', 'standard', 'internal', 'batch']).toContain(tier);
    });

    it('GET /health/ready returns X-SLO-Tier header', async () => {
      const response = await fetch(`${BASE_URL}/api/evidence-center/health/ready`);
      
      const tier = response.headers.get('X-SLO-Tier');
      expect(tier).toBeTruthy();
      expect(['critical', 'standard', 'internal', 'batch']).toContain(tier);
    });

    it('health endpoints are classified as internal tier', async () => {
      // Health endpoints are internal (not user-facing)
      // They should have relaxed SLOs compared to user APIs
      const response = await fetch(`${BASE_URL}/api/evidence-center/health/live`);
      
      expect(response.headers.get('X-SLO-Tier')).toBe('internal');
    });
  });
});
