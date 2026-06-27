import { db } from '@/lib/db';
import {
  approvalPolicyProfileSchema,
  DEFAULT_POLICY_PROFILE,
  type ApprovalPolicyProfile,
} from '@/packages/domains/contracts/src/schemas';

interface ApprovalPolicyProfileRow {
  profile_json: string;
}

// Singleton config: there is exactly one active governance policy at a time.
// Keyed by a constant id so setActivePolicyProfile replaces rather than appends.
const ACTIVE_PROFILE_ID = 'active';

let tableReady = false;

async function ensureApprovalPolicyProfileTable(): Promise<void> {
  if (tableReady) return;

  await db.execute(
    `CREATE TABLE IF NOT EXISTS approval_policy_profiles (
      id TEXT PRIMARY KEY,
      version TEXT NOT NULL,
      profile_json TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    )`,
    []
  );

  tableReady = true;
}

/**
 * Returns the persisted active approval policy profile, or the canonical
 * DEFAULT_POLICY_PROFILE when none has been configured. A malformed or
 * out-of-schema persisted row also falls back to the default rather than
 * throwing — the policy precheck must always have a usable envelope.
 */
export async function getActivePolicyProfile(): Promise<ApprovalPolicyProfile> {
  await ensureApprovalPolicyProfileTable();

  const rows = (await db.query(
    `SELECT profile_json FROM approval_policy_profiles WHERE id = ? LIMIT 1`,
    [ACTIVE_PROFILE_ID]
  )) as unknown as ApprovalPolicyProfileRow[];

  const row = (rows ?? [])[0];
  if (!row) return DEFAULT_POLICY_PROFILE;

  try {
    return approvalPolicyProfileSchema.parse(JSON.parse(row.profile_json) as unknown);
  } catch {
    return DEFAULT_POLICY_PROFILE;
  }
}

/**
 * Validates and upserts the active approval policy profile. Rejects an
 * out-of-schema profile before touching the database. Uses ON CONFLICT DO
 * UPDATE because the active policy is mutable config, not an append-only event.
 */
export async function setActivePolicyProfile(
  profile: ApprovalPolicyProfile
): Promise<ApprovalPolicyProfile> {
  const parsed = approvalPolicyProfileSchema.parse(profile);

  await ensureApprovalPolicyProfileTable();

  await db.execute(
    `INSERT INTO approval_policy_profiles (id, version, profile_json, updated_at)
     VALUES (?, ?, ?, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
     ON CONFLICT(id) DO UPDATE SET
       version = excluded.version,
       profile_json = excluded.profile_json,
       updated_at = excluded.updated_at`,
    [ACTIVE_PROFILE_ID, parsed.version, JSON.stringify(parsed)]
  );

  return parsed;
}
