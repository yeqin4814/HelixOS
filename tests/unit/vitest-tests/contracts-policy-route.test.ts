import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApprovalPolicyProfile } from '@/packages/domains/contracts/src/schemas';
import { DEFAULT_POLICY_PROFILE } from '@/packages/domains/contracts/src/schemas';

const { getActivePolicyProfileMock, setActivePolicyProfileMock } = vi.hoisted(() => ({
  getActivePolicyProfileMock: vi.fn(),
  setActivePolicyProfileMock: vi.fn(),
}));

vi.mock('@/lib/services/contracts/approval-policy-profile-store', () => ({
  getActivePolicyProfile: getActivePolicyProfileMock,
  setActivePolicyProfile: setActivePolicyProfileMock,
}));

import { GET, PUT } from '@/app/api/contracts/policy/route';

const customProfile: ApprovalPolicyProfile = {
  version: '2.0.0',
  allows_identified_pii: true,
  allowed_jurisdictions: ['US', 'EU'],
  max_retention_days: 730,
  low_risk_max_cost_usd: 75000,
  require_human_if_policy_exception: true,
};

describe('/api/contracts/policy route', () => {
  beforeEach(() => {
    getActivePolicyProfileMock.mockReset();
    setActivePolicyProfileMock.mockReset();
  });

  describe('GET', () => {
    it('returns the active policy profile', async () => {
      getActivePolicyProfileMock.mockResolvedValue(DEFAULT_POLICY_PROFILE);

      const response = await GET();
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body.success).toBe(true);
      expect(body.profile).toEqual(DEFAULT_POLICY_PROFILE);
    });

    it('returns 500 when the store throws', async () => {
      getActivePolicyProfileMock.mockRejectedValue(new Error('db down'));

      const response = await GET();
      const body = await response.json();

      expect(response.status).toBe(500);
      expect(body.success).toBe(false);
    });
  });

  describe('PUT', () => {
    it('persists a valid profile and returns 200', async () => {
      setActivePolicyProfileMock.mockResolvedValue(customProfile);

      const request = new Request('http://localhost/api/contracts/policy', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(customProfile),
      });

      const response = await PUT(request as any);
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body.success).toBe(true);
      expect(body.profile).toEqual(customProfile);
      expect(setActivePolicyProfileMock).toHaveBeenCalledTimes(1);
    });

    it('returns 422 when the profile fails schema validation', async () => {
      const invalid = { ...customProfile, allowed_jurisdictions: [] };

      const request = new Request('http://localhost/api/contracts/policy', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(invalid),
      });

      const response = await PUT(request as any);
      const body = await response.json();

      expect(response.status).toBe(422);
      expect(body.success).toBe(false);
      // never reaches the store when validation fails
      expect(setActivePolicyProfileMock).not.toHaveBeenCalled();
    });

    it('returns 400 on malformed JSON', async () => {
      const request = new Request('http://localhost/api/contracts/policy', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: '{ not json',
      });

      const response = await PUT(request as any);
      expect(response.status).toBe(400);
      expect(setActivePolicyProfileMock).not.toHaveBeenCalled();
    });
  });
});
