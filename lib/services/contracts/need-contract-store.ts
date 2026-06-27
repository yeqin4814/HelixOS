import { db } from '@/lib/db';
import {
  assertNeedContractStatusTransition,
  approvalPolicyProfileSchema,
  DEFAULT_POLICY_PROFILE,
  evaluateNeedContractPolicyPrecheck,
  needContractSchema,
  needContractStatusSchema,
  type ApprovalPolicyProfile,
  type NeedContract,
  type NeedContractStatus,
} from '@/packages/domains/contracts/src/schemas';

interface NeedContractRow {
  id: string;
  version: string;
  status: NeedContract['status'];
  decision_intent: string;
  stakeholder: string;
  payload_json: string;
  created_at: string;
  updated_at: string;
}

const DEFAULT_POLICY_PROFILE_FALLBACK: ApprovalPolicyProfile = DEFAULT_POLICY_PROFILE;

let tableReady = false;

async function ensureNeedContractTable(): Promise<void> {
  if (tableReady) return;

  await db.execute(
    `CREATE TABLE IF NOT EXISTS need_contracts (
      id TEXT PRIMARY KEY,
      version TEXT NOT NULL,
      status TEXT NOT NULL,
      decision_intent TEXT NOT NULL,
      stakeholder TEXT NOT NULL,
      payload_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    )`,
    []
  );

  tableReady = true;
}

function parseNeedContractRow(row: NeedContractRow): NeedContract {
  const parsed = JSON.parse(row.payload_json) as unknown;
  return needContractSchema.parse(parsed);
}

export async function createNeedContract(params: {
  needContract: NeedContract;
  policyProfile?: ApprovalPolicyProfile;
}): Promise<{ needContract: NeedContract; policyPass: boolean; policyReasons: string[] }> {
  await ensureNeedContractTable();

  const needContract = needContractSchema.parse(params.needContract);
  const policyProfile = approvalPolicyProfileSchema.parse(
    params.policyProfile ?? DEFAULT_POLICY_PROFILE_FALLBACK
  );

  const policyResult = evaluateNeedContractPolicyPrecheck(needContract, policyProfile);

  // Enforce verdict boundary: policy-failed contracts are not persisted
  // in the accepted-contracts store.
  if (!policyResult.pass) {
    return {
      needContract,
      policyPass: false,
      policyReasons: policyResult.reasons,
    };
  }

  await db.execute(
    `INSERT INTO need_contracts
      (id, version, status, decision_intent, stakeholder, payload_json, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
     ON CONFLICT(id) DO UPDATE SET
       version = excluded.version,
       status = excluded.status,
       decision_intent = excluded.decision_intent,
       stakeholder = excluded.stakeholder,
       payload_json = excluded.payload_json,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')`,
    [
      needContract.id,
      needContract.version,
      needContract.status,
      needContract.decision_intent,
      needContract.stakeholder,
      JSON.stringify(needContract),
      needContract.created_at,
    ]
  );

  return {
    needContract,
    policyPass: true,
    policyReasons: policyResult.reasons,
  };
}

export async function listNeedContracts(filter?: {
  status?: NeedContract['status'];
}): Promise<NeedContract[]> {
  await ensureNeedContractTable();

  if (filter?.status) {
    const status = needContractStatusSchema.parse(filter.status);
    const rows = (await db.query(
      `SELECT id, version, status, decision_intent, stakeholder, payload_json, created_at, updated_at
       FROM need_contracts
       WHERE status = ?
       ORDER BY updated_at DESC`,
      [status]
    )) as unknown as NeedContractRow[];

    return (rows ?? []).map(parseNeedContractRow);
  }

  const rows = (await db.query(
    `SELECT id, version, status, decision_intent, stakeholder, payload_json, created_at, updated_at
     FROM need_contracts
     ORDER BY updated_at DESC`,
    []
  )) as unknown as NeedContractRow[];

  return (rows ?? []).map(parseNeedContractRow);
}

export async function updateNeedContractStatus(params: {
  id: string;
  toStatus: NeedContractStatus;
  approvedBy?: string;
  approvedAt?: string;
  closedReason?: string;
}): Promise<NeedContract> {
  await ensureNeedContractTable();

  const toStatus = needContractStatusSchema.parse(params.toStatus);
  const rows = (await db.query(
    `SELECT id, version, status, decision_intent, stakeholder, payload_json, created_at, updated_at
     FROM need_contracts
     WHERE id = ?
     LIMIT 1`,
    [params.id]
  )) as unknown as NeedContractRow[];

  const existingRow = rows?.[0];
  if (!existingRow) {
    throw new Error(`NeedContract not found: ${params.id}`);
  }

  const existing = parseNeedContractRow(existingRow);
  assertNeedContractStatusTransition(existing.status, toStatus);

  const updated = needContractSchema.parse({
    ...existing,
    status: toStatus,
    approved_by: toStatus === 'approved' ? params.approvedBy : existing.approved_by,
    approved_at: toStatus === 'approved' ? params.approvedAt : existing.approved_at,
    closed_reason: toStatus === 'closed' ? params.closedReason : existing.closed_reason,
  });

  await db.execute(
    `UPDATE need_contracts
     SET status = ?,
         payload_json = ?,
         updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
     WHERE id = ?`,
    [updated.status, JSON.stringify(updated), updated.id]
  );

  return updated;
}
