import { db } from '@/lib/db';
import {
  agentActionRecordSchema,
  type AgentActionRecord,
} from '@/packages/domains/contracts/src/schemas';

interface AgentActionRecordRow {
  id: string;
  action_name: string;
  actor: string;
  result: string;
  confidence: number;
  payload_json: string;
  created_at: string;
}

let tableReady = false;

async function ensureAgentActionRecordTable(): Promise<void> {
  if (tableReady) return;

  // Append-only audit foundation for the M6 bounded-agentic layer.
  // Rows are immutable once written; there is no UPDATE/DELETE path.
  await db.execute(
    `CREATE TABLE IF NOT EXISTS agent_action_records (
      id TEXT PRIMARY KEY,
      action_name TEXT NOT NULL,
      actor TEXT NOT NULL,
      result TEXT NOT NULL,
      confidence REAL NOT NULL,
      payload_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    )`,
    []
  );

  tableReady = true;
}

function parseAgentActionRecordRow(row: AgentActionRecordRow): AgentActionRecord {
  return agentActionRecordSchema.parse(JSON.parse(row.payload_json) as unknown);
}

/**
 * Append an immutable AgentActionRecord. Validates against the schema before
 * writing. Uses INSERT ... ON CONFLICT DO NOTHING so a replayed record id is a
 * no-op rather than a mutation — preserving append-only semantics.
 */
export async function recordAgentAction(
  record: AgentActionRecord
): Promise<AgentActionRecord> {
  const parsed = agentActionRecordSchema.parse(record);

  await ensureAgentActionRecordTable();

  await db.execute(
    `INSERT INTO agent_action_records
      (id, action_name, actor, result, confidence, payload_json, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO NOTHING`,
    [
      parsed.id,
      parsed.action_name,
      parsed.actor,
      parsed.result,
      parsed.confidence,
      JSON.stringify(parsed),
      parsed.created_at,
    ]
  );

  return parsed;
}

export async function listAgentActionRecords(filter?: {
  actionName?: string;
}): Promise<AgentActionRecord[]> {
  await ensureAgentActionRecordTable();

  if (filter?.actionName) {
    const rows = (await db.query(
      `SELECT id, action_name, actor, result, confidence, payload_json, created_at
       FROM agent_action_records
       WHERE action_name = ?
       ORDER BY created_at DESC`,
      [filter.actionName]
    )) as unknown as AgentActionRecordRow[];

    return (rows ?? []).map(parseAgentActionRecordRow);
  }

  const rows = (await db.query(
    `SELECT id, action_name, actor, result, confidence, payload_json, created_at
     FROM agent_action_records
     ORDER BY created_at DESC`,
    []
  )) as unknown as AgentActionRecordRow[];

  return (rows ?? []).map(parseAgentActionRecordRow);
}

/**
 * Maps a NeedContract policy-precheck outcome into an AgentActionRecord.
 * A passing precheck records `success`; a failing precheck records `escalated`
 * (the contract is held for human routing rather than silently dropped), with
 * one guardrail check per failure reason.
 */
export function buildPolicyPrecheckActionRecord(params: {
  id: string;
  needContractId: string;
  pass: boolean;
  reasons: string[];
  createdAt: string;
}): AgentActionRecord {
  const guardrail_checks = params.pass
    ? [{ name: 'policy_envelope', passed: true }]
    : params.reasons.map((reason) => ({
        name: 'policy_envelope',
        passed: false,
        detail: reason,
      }));

  return agentActionRecordSchema.parse({
    id: params.id,
    action_name: 'need_contract.policy_precheck',
    actor: 'agent',
    confidence: 1,
    guardrail_checks,
    tool_calls: [
      {
        tool: 'evaluateNeedContractPolicyPrecheck',
        status: params.pass ? 'success' : 'failure',
        metadata: { need_contract_id: params.needContractId },
      },
    ],
    result: params.pass ? 'success' : 'escalated',
    created_at: params.createdAt,
  });
}

/**
 * Maps a NeedContract status transition (approve/activate/etc.) into a
 * human-actor AgentActionRecord so governance transitions are captured in the
 * append-only audit trail, not just the initial policy precheck.
 */
export function buildStatusTransitionActionRecord(params: {
  id: string;
  needContractId: string;
  toStatus: string;
  actorRef?: string;
  createdAt: string;
}): AgentActionRecord {
  return agentActionRecordSchema.parse({
    id: params.id,
    action_name: 'need_contract.status_transition',
    actor: 'human',
    confidence: 1,
    guardrail_checks: [{ name: 'status_transition_allowed', passed: true }],
    tool_calls: [
      {
        tool: 'updateNeedContractStatus',
        status: 'success',
        metadata: {
          need_contract_id: params.needContractId,
          to_status: params.toStatus,
          ...(params.actorRef ? { actor_ref: params.actorRef } : {}),
        },
      },
    ],
    result: 'success',
    created_at: params.createdAt,
  });
}

/**
 * Maps an agent-assisted NeedContract drafting outcome into an AgentActionRecord.
 * The agent's overall confidence is recorded verbatim; the list of drafted field
 * keys is captured as tool metadata so the audit trail shows exactly what the
 * agent proposed (a human still reviews and submits the contract). A low-confidence
 * draft (< 0.5) is flagged via a failed guardrail rather than blocked.
 */
export function buildDraftActionRecord(params: {
  id: string;
  confidence: number;
  draftedFields: string[];
  createdAt: string;
}): AgentActionRecord {
  const lowConfidence = params.confidence < 0.5;
  return agentActionRecordSchema.parse({
    id: params.id,
    action_name: 'need_contract.draft',
    actor: 'agent',
    confidence: params.confidence,
    guardrail_checks: [
      {
        name: 'draft_confidence',
        passed: !lowConfidence,
        ...(lowConfidence ? { detail: 'Low-confidence draft — review carefully.' } : {}),
      },
    ],
    tool_calls: [
      {
        tool: 'draftNeedContractFromBrief',
        status: 'success',
        metadata: { drafted_fields: params.draftedFields },
      },
    ],
    result: 'success',
    created_at: params.createdAt,
  });
}
