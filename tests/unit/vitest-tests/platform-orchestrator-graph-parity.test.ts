import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AIMessage } from '@langchain/core/messages';

const { accessInvoke, kpiInvoke, policyInvoke } = vi.hoisted(() => ({
  accessInvoke: vi.fn(),
  kpiInvoke: vi.fn(),
  policyInvoke: vi.fn(),
}));

vi.mock('@/packages/core/agents/src/orchestration/access-graph', () => ({
  accessGraph: { invoke: accessInvoke },
}));

vi.mock('@/packages/core/agents/src/orchestration/kpi-graph', () => ({
  kpiGraph: { invoke: kpiInvoke },
}));

vi.mock('@/packages/core/agents/src/orchestration/policy-graph', () => ({
  policyGraph: { invoke: policyInvoke },
}));

vi.mock('@/packages/core/agents/src/voltagent-config', async (importOriginal) => {
  const actual = await importOriginal<any>();
  return {
    ...actual,
    logger: {
      info: vi.fn(),
      warn: vi.fn(),
      error: vi.fn(),
      debug: vi.fn(),
    },
  };
});

import { accessPlatformOrchestrator } from '@/packages/core/agents/src/access/access-orchestrator';
import { kpiPlatformOrchestrator } from '@/packages/core/agents/src/kpi/kpi-orchestrator';
import { policyPlatformOrchestrator } from '@/packages/core/agents/src/policy/policy-orchestrator';

describe('Platform Orchestrator Graph Parity', () => {
  beforeEach(() => {
    accessInvoke.mockReset();
    kpiInvoke.mockReset();
    policyInvoke.mockReset();

    accessInvoke.mockResolvedValue({
      intent: 'identity',
      results: { granted: true },
      auditTrail: ['access-ok'],
      finalResponse: 'Access GRANTED: role is authorized',
    });

    kpiInvoke.mockResolvedValue({
      intent: 'query',
      results: { calculator: { metric: 94.2 } },
      telemetry: { startTime: 1, endTime: 2 },
      auditTrail: ['kpi-ok'],
      messages: [new AIMessage({ content: 'KPI synthesis complete.' })],
    });

    policyInvoke.mockResolvedValue({
      intent: 'quality',
      results: { general: 'Delegated to Quality Graph' },
      auditTrail: ['policy-ok'],
      finalResponse: 'Policy synthesis complete.',
    });
  });

  it('routes Access through accessGraph instead of returning migration stub text', async () => {
    const result = await accessPlatformOrchestrator.generateText('Evaluate access for oncology analyst', { threadId: 't-access' });

    expect(accessInvoke).toHaveBeenCalledTimes(1);
    const [state, options] = accessInvoke.mock.calls[0];
    expect(state.messages?.length).toBe(1);
    expect(options?.configurable?.thread_id).toBe('t-access');
    expect(result.text).toContain('Access GRANTED');
    expect(result.text).not.toContain('pending migration to LangGraph');
    expect(result.results.granted).toBe(true);
  });

  it('routes KPI through kpiGraph and returns synthesized graph output', async () => {
    const result = await kpiPlatformOrchestrator.generateText('Show governance KPI trend for last 30 days', { threadId: 't-kpi' });

    expect(kpiInvoke).toHaveBeenCalledTimes(1);
    const [state, options] = kpiInvoke.mock.calls[0];
    expect(state.messages?.length).toBe(1);
    expect(options?.configurable?.thread_id).toBe('t-kpi');
    expect(result.text).toContain('KPI synthesis complete');
    expect(result.text).not.toContain('pending migration to LangGraph');
    expect(result.results.calculator.metric).toBe(94.2);
  });

  it('routes Policy through policyGraph and returns finalResponse', async () => {
    const result = await policyPlatformOrchestrator.generateText('Enforce quality policy controls for trial data', { threadId: 't-policy' });

    expect(policyInvoke).toHaveBeenCalledTimes(1);
    const [state, options] = policyInvoke.mock.calls[0];
    expect(state.messages?.length).toBe(1);
    expect(options?.configurable?.thread_id).toBe('t-policy');
    expect(result.text).toBe('Policy synthesis complete.');
    expect(result.text).not.toContain('pending migration to LangGraph');
    expect(result.results.general).toContain('Quality Graph');
  });
});
