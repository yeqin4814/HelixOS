import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApprovalPolicyProfile } from '@/packages/domains/contracts/src/schemas';
import { DEFAULT_POLICY_PROFILE } from '@/packages/domains/contracts/src/schemas';

const { dbExecuteMock, dbQueryMock } = vi.hoisted(() => ({
  dbExecuteMock: vi.fn(),
  dbQueryMock: vi.fn(),
}));

vi.mock('@/lib/db', () => ({
  db: {
    execute: dbExecuteMock,
    query: dbQueryMock,
  },
}));

import {
  getActivePolicyProfile,
  setActivePolicyProfile,
} from './approval-policy-profile-store';

const customProfile: ApprovalPolicyProfile = {
  version: '2.0.0',
  allows_identified_pii: true,
  allowed_jurisdictions: ['US', 'EU'],
  max_retention_days: 730,
  low_risk_max_cost_usd: 75000,
  require_human_if_policy_exception: true,
};

describe('approval-policy-profile-store', () => {
  beforeEach(() => {
    dbExecuteMock.mockReset();
    dbQueryMock.mockReset();
    dbQueryMock.mockResolvedValue([]);
  });

  describe('getActivePolicyProfile', () => {
    it('returns the canonical default when no profile is persisted', async () => {
      const profile = await getActivePolicyProfile();
      expect(profile).toEqual(DEFAULT_POLICY_PROFILE);
      // no INSERT should occur on a read
      const insertCalls = dbExecuteMock.mock.calls.filter((c) =>
        /INSERT INTO approval_policy_profiles/i.test(String(c[0]))
      );
      expect(insertCalls).toHaveLength(0);
    });

    it('parses and returns the persisted active profile when present', async () => {
      dbQueryMock.mockResolvedValueOnce([
        { profile_json: JSON.stringify(customProfile) },
      ]);
      const profile = await getActivePolicyProfile();
      expect(profile).toEqual(customProfile);
    });

    it('falls back to the default when the persisted JSON is malformed', async () => {
      dbQueryMock.mockResolvedValueOnce([{ profile_json: '{ not json' }]);
      const profile = await getActivePolicyProfile();
      expect(profile).toEqual(DEFAULT_POLICY_PROFILE);
    });
  });

  describe('setActivePolicyProfile', () => {
    it('validates and upserts the active profile', async () => {
      const result = await setActivePolicyProfile(customProfile);

      expect(result).toEqual(customProfile);
      const insertCalls = dbExecuteMock.mock.calls.filter((c) =>
        /INSERT INTO approval_policy_profiles/i.test(String(c[0]))
      );
      expect(insertCalls).toHaveLength(1);
      // config is mutable: replacing the active profile must upsert
      expect(String(insertCalls[0][0])).toMatch(/DO UPDATE/i);
    });

    it('rejects an invalid profile without inserting', async () => {
      const invalid = {
        ...customProfile,
        allowed_jurisdictions: [],
      } as unknown as ApprovalPolicyProfile;

      await expect(setActivePolicyProfile(invalid)).rejects.toThrow();

      const insertCalls = dbExecuteMock.mock.calls.filter((c) =>
        /INSERT INTO approval_policy_profiles/i.test(String(c[0]))
      );
      expect(insertCalls).toHaveLength(0);
    });
  });
});
