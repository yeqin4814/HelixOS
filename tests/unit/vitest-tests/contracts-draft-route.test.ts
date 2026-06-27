import { beforeEach, describe, expect, it, vi } from 'vitest';

const { recordAgentActionMock } = vi.hoisted(() => ({
  recordAgentActionMock: vi.fn(),
}));

vi.mock('@/lib/services/contracts/agent-action-record-store', async (importOriginal) => {
  const actual = await importOriginal<
    typeof import('@/lib/services/contracts/agent-action-record-store')
  >();
  return {
    ...actual,
    recordAgentAction: recordAgentActionMock,
  };
});

import { POST } from '@/app/api/contracts/draft/route';

describe('/api/contracts/draft route', () => {
  beforeEach(() => {
    recordAgentActionMock.mockReset();
    recordAgentActionMock.mockResolvedValue(undefined);
  });

  it('returns a draft with fields, confidence and provenance', async () => {
    const request = new Request('http://localhost/api/contracts/draft', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        brief:
          'Assess adult diabetes patients in the EU using de-identified data, retain for 365 days, budget $75,000.',
      }),
    });

    const response = await POST(request as any);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.draft.fields.jurisdiction).toBe('EU');
    expect(body.draft.fields.pii_handling).toBe('deidentified');
    expect(body.draft.fields.cost_ceiling_usd).toBe(75000);
    expect(body.draft.overallConfidence).toBeGreaterThan(0);
    expect(body.draft.provenance.jurisdiction).toBeTruthy();
  });

  it('logs an agent action record (best-effort) without altering the response', async () => {
    const request = new Request('http://localhost/api/contracts/draft', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ brief: 'Use de-identified data in the US.' }),
    });

    const response = await POST(request as any);
    expect(response.status).toBe(200);
    expect(recordAgentActionMock).toHaveBeenCalledTimes(1);
    const record = recordAgentActionMock.mock.calls[0][0];
    expect(record.action_name).toBe('need_contract.draft');
    expect(record.actor).toBe('agent');
  });

  it('still returns 200 when audit logging throws (best-effort)', async () => {
    recordAgentActionMock.mockRejectedValue(new Error('audit down'));

    const request = new Request('http://localhost/api/contracts/draft', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ brief: 'Use de-identified data in the US.' }),
    });

    const response = await POST(request as any);
    const body = await response.json();
    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
  });

  it('returns 400 when the brief is missing or empty', async () => {
    const request = new Request('http://localhost/api/contracts/draft', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ brief: '   ' }),
    });

    const response = await POST(request as any);
    expect(response.status).toBe(400);
    expect(recordAgentActionMock).not.toHaveBeenCalled();
  });

  it('returns 400 on malformed JSON', async () => {
    const request = new Request('http://localhost/api/contracts/draft', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{ not json',
    });

    const response = await POST(request as any);
    expect(response.status).toBe(400);
  });
});
