import { beforeEach, describe, expect, it, vi } from 'vitest';

const { createNeedContractMock, listNeedContractsMock, updateNeedContractStatusMock } = vi.hoisted(() => ({
  createNeedContractMock: vi.fn(),
  listNeedContractsMock: vi.fn(),
  updateNeedContractStatusMock: vi.fn(),
}));

vi.mock('@/lib/services/contracts/need-contract-store', () => ({
  createNeedContract: createNeedContractMock,
  listNeedContracts: listNeedContractsMock,
  updateNeedContractStatus: updateNeedContractStatusMock,
}));

import { GET, PATCH, POST } from '@/app/api/contracts/needs/route';

const baseNeedContract = {
  id: '11111111-1111-4111-8111-111111111111',
  version: '1.0.0',
  decision_intent: 'Assess protocol cohort viability',
  stakeholder: 'Clinical Ops',
  population: {
    description: 'Adults with inclusion criteria',
    omop_filters: ['condition:123'],
    code_lists: ['icd10:E11'],
  },
  measures: [
    {
      name: 'Cohort size',
      definition: 'Eligible patient count',
      unit: 'count',
      acceptable_thresholds: ['>=1000'],
    },
  ],
  temporal: {
    baseline_date: '2026-01-01',
    lookback_days: 365,
    freshness_cadence_hours: 24,
  },
  grain: {
    atomic_unit: 'patient',
    dimensions: ['site'],
  },
  policy_envelope: {
    pii_handling: 'deidentified',
    jurisdiction: 'US',
    retention_days: 180,
    allowed_uses: ['analysis'],
  },
  acceptance_gates: {
    min_completeness_pct: 95,
    max_latency_hours: 48,
    quality_score: 90,
  },
  economic_bound: {
    cost_ceiling_usd: 10000,
    expected_roi_usd: 75000,
  },
  created_by: 'owner@helix.ai',
  created_at: '2026-06-24T00:00:00Z',
  status: 'submitted' as const,
};

describe('/api/contracts/needs route', () => {
  beforeEach(() => {
    createNeedContractMock.mockReset();
    listNeedContractsMock.mockReset();
    updateNeedContractStatusMock.mockReset();
  });

  it('returns 201 on successful POST', async () => {
    createNeedContractMock.mockResolvedValue({
      needContract: baseNeedContract,
      policyPass: true,
      policyReasons: [],
    });

    const request = new Request('http://localhost/api/contracts/needs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(baseNeedContract),
    });

    const response = await POST(request as any);
    const body = await response.json();
    expect(response.status).toBe(201);
    expect(body.success).toBe(true);
  });

  it('ignores a client-supplied id on POST and assigns a server-generated one', async () => {
    createNeedContractMock.mockResolvedValue({
      needContract: baseNeedContract,
      policyPass: true,
      policyReasons: [],
    });

    const attackerId = '99999999-9999-4999-8999-999999999999';
    const request = new Request('http://localhost/api/contracts/needs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...baseNeedContract, id: attackerId }),
    });

    const response = await POST(request as any);
    expect(response.status).toBe(201);
    // The store must be called with a server-generated id, never the client's.
    const passedContract = createNeedContractMock.mock.calls[0][0].needContract;
    expect(passedContract.id).not.toBe(attackerId);
    expect(passedContract.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    );
  });

  it('returns 422 when policy precheck fails', async () => {
    createNeedContractMock.mockResolvedValue({
      needContract: baseNeedContract,
      policyPass: false,
      policyReasons: ['cost ceiling exceeds low-risk policy threshold'],
    });

    const request = new Request('http://localhost/api/contracts/needs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(baseNeedContract),
    });

    const response = await POST(request as any);
    expect(response.status).toBe(422);
  });

  it('returns list on GET', async () => {
    listNeedContractsMock.mockResolvedValue([baseNeedContract]);
    const request = new Request('http://localhost/api/contracts/needs', {
      method: 'GET',
    });

    const response = await GET(request as any);
    const body = await response.json();
    expect(response.status).toBe(200);
    expect(body.count).toBe(1);
  });

  it('returns 200 on successful PATCH status transition', async () => {
    updateNeedContractStatusMock.mockResolvedValue({
      ...baseNeedContract,
      status: 'approved',
      approved_by: 'director@helix.ai',
      approved_at: '2026-06-24T01:00:00Z',
    });

    const request = new Request('http://localhost/api/contracts/needs', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: baseNeedContract.id,
        toStatus: 'approved',
        approvedBy: 'director@helix.ai',
        approvedAt: '2026-06-24T01:00:00Z',
      }),
    });

    const response = await PATCH(request as any);
    const body = await response.json();
    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.needContract.status).toBe('approved');
  });

  it('returns 409 when PATCH transition violates lifecycle rule', async () => {
    updateNeedContractStatusMock.mockRejectedValue(
      new Error('Invalid NeedContract status transition: approved -> draft')
    );

    const request = new Request('http://localhost/api/contracts/needs', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: baseNeedContract.id,
        toStatus: 'draft',
      }),
    });

    const response = await PATCH(request as any);
    expect(response.status).toBe(409);
  });

  it('returns 200 on successful PATCH to closed with closed_reason', async () => {
    updateNeedContractStatusMock.mockResolvedValue({
      ...baseNeedContract,
      status: 'closed',
      closed_reason: 'Cohort successfully delivered',
    });

    const request = new Request('http://localhost/api/contracts/needs', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: baseNeedContract.id,
        toStatus: 'closed',
        closedReason: 'Cohort successfully delivered',
      }),
    });

    const response = await PATCH(request as any);
    const body = await response.json();
    expect(response.status).toBe(200);
    expect(body.needContract.closed_reason).toBe('Cohort successfully delivered');
  });

  it('returns 400 when PATCH approved transition is missing approval metadata', async () => {
    const request = new Request('http://localhost/api/contracts/needs', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: baseNeedContract.id,
        toStatus: 'approved',
      }),
    });

    const response = await PATCH(request as any);
    expect(response.status).toBe(400);
    expect(updateNeedContractStatusMock).not.toHaveBeenCalled();
  });

  it('returns 400 when PATCH approved transition has empty approval metadata', async () => {
    const request = new Request('http://localhost/api/contracts/needs', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: baseNeedContract.id,
        toStatus: 'approved',
        approvedBy: '   ',
        approvedAt: '',
      }),
    });

    const response = await PATCH(request as any);
    expect(response.status).toBe(400);
    expect(updateNeedContractStatusMock).not.toHaveBeenCalled();
  });

  it('returns 400 when PATCH closed transition has empty closedReason', async () => {
    const request = new Request('http://localhost/api/contracts/needs', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: baseNeedContract.id,
        toStatus: 'closed',
        closedReason: '   ',
      }),
    });

    const response = await PATCH(request as any);
    expect(response.status).toBe(400);
    expect(updateNeedContractStatusMock).not.toHaveBeenCalled();
  });

  it('returns 409 when PATCH attempts closed->closed terminal transition', async () => {
    updateNeedContractStatusMock.mockRejectedValue(
      new Error('Invalid NeedContract status transition: closed -> closed')
    );

    const request = new Request('http://localhost/api/contracts/needs', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: baseNeedContract.id,
        toStatus: 'closed',
        closedReason: 'Already closed',
      }),
    });

    const response = await PATCH(request as any);
    const body = await response.json();
    expect(response.status).toBe(409);
    expect(body.success).toBe(false);
    expect(body.error).toMatch(/invalid needcontract status transition/i);
  });
});
