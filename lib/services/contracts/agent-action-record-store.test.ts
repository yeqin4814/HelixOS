import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AgentActionRecord } from '@/packages/domains/contracts/src/schemas';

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
  buildPolicyPrecheckActionRecord,
  listAgentActionRecords,
  recordAgentAction,
} from './agent-action-record-store';

const baseRecord: AgentActionRecord = {
  id: '22222222-2222-4222-8222-222222222222',
  action_name: 'need_contract.policy_precheck',
  actor: 'agent',
  confidence: 1,
  guardrail_checks: [{ name: 'policy_envelope', passed: true }],
  tool_calls: [
    { tool: 'evaluateNeedContractPolicyPrecheck', status: 'success' },
  ],
  result: 'success',
  created_at: '2026-06-27T00:00:00Z',
};

describe('agent-action-record-store', () => {
  beforeEach(() => {
    dbExecuteMock.mockReset();
    dbQueryMock.mockReset();
    dbQueryMock.mockResolvedValue([]);
  });

  it('validates and appends an agent action record (create table + insert)', async () => {
    const result = await recordAgentAction(baseRecord);

    expect(result).toEqual(baseRecord);
    // one CREATE TABLE IF NOT EXISTS + one INSERT
    expect(dbExecuteMock).toHaveBeenCalledTimes(2);
    const insertSql = String(dbExecuteMock.mock.calls[1][0]);
    expect(insertSql).toMatch(/INSERT INTO agent_action_records/i);
    // append-only: must never UPDATE existing rows
    expect(insertSql).not.toMatch(/DO UPDATE/i);
  });

  it('rejects an invalid record without inserting', async () => {
    const invalid = { ...baseRecord, confidence: 5 } as unknown as AgentActionRecord;
    await expect(recordAgentAction(invalid)).rejects.toThrow();
    // create-table may run, but no INSERT should be attempted
    const insertCalls = dbExecuteMock.mock.calls.filter((c) =>
      /INSERT INTO agent_action_records/i.test(String(c[0]))
    );
    expect(insertCalls).toHaveLength(0);
  });

  it('lists records parsed and newest-first', async () => {
    dbQueryMock.mockResolvedValueOnce([
      {
        id: baseRecord.id,
        action_name: baseRecord.action_name,
        actor: baseRecord.actor,
        result: baseRecord.result,
        confidence: baseRecord.confidence,
        payload_json: JSON.stringify(baseRecord),
        created_at: baseRecord.created_at,
      },
    ]);

    const records = await listAgentActionRecords();
    expect(records).toHaveLength(1);
    expect(records[0]).toEqual(baseRecord);
    const selectSql = String(dbQueryMock.mock.calls[0][0]);
    expect(selectSql).toMatch(/ORDER BY created_at DESC/i);
  });

  it('filters by action_name when provided', async () => {
    await listAgentActionRecords({ actionName: 'need_contract.policy_precheck' });
    const selectSql = String(dbQueryMock.mock.calls[0][0]);
    const params = dbQueryMock.mock.calls[0][1] as unknown[];
    expect(selectSql).toMatch(/WHERE action_name = \?/i);
    expect(params).toContain('need_contract.policy_precheck');
  });

  it('builds a passing policy-precheck record from a pass result', () => {
    const record = buildPolicyPrecheckActionRecord({
      id: baseRecord.id,
      needContractId: '11111111-1111-4111-8111-111111111111',
      pass: true,
      reasons: [],
      createdAt: baseRecord.created_at,
    });

    expect(record.action_name).toBe('need_contract.policy_precheck');
    expect(record.actor).toBe('agent');
    expect(record.result).toBe('success');
    expect(record.guardrail_checks.every((g) => g.passed)).toBe(true);
    expect(record.tool_calls[0]?.metadata?.need_contract_id).toBe(
      '11111111-1111-4111-8111-111111111111'
    );
  });

  it('builds an escalated record with a guardrail check per failure reason', () => {
    const record = buildPolicyPrecheckActionRecord({
      id: baseRecord.id,
      needContractId: '11111111-1111-4111-8111-111111111111',
      pass: false,
      reasons: [
        'cost ceiling exceeds low-risk policy threshold',
        'jurisdiction is not allowed by policy profile',
      ],
      createdAt: baseRecord.created_at,
    });

    expect(record.result).toBe('escalated');
    const failed = record.guardrail_checks.filter((g) => !g.passed);
    expect(failed).toHaveLength(2);
    expect(record.tool_calls[0]?.status).toBe('failure');
  });
});
