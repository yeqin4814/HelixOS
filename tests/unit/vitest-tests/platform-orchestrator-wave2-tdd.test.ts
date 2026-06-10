import { describe, it, expect, vi, beforeEach } from 'vitest';

const { insightsInvoke, semanticInvoke } = vi.hoisted(() => ({
  insightsInvoke: vi.fn(),
  semanticInvoke: vi.fn(),
}));

vi.mock('@/packages/core/agents/src/orchestration/insights-graph', () => ({
  insightsGraph: { invoke: insightsInvoke },
}));

vi.mock('@/packages/core/agents/src/orchestration/semantic-graph', () => ({
  semanticGraph: { invoke: semanticInvoke },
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

import { insightsPlatformOrchestrator } from '@/packages/core/agents/src/insights/insights-orchestrator';
import { semanticPlatformOrchestrator } from '@/packages/core/agents/src/semantic/semantic-orchestrator';

describe('Platform Orchestrator Wave2 TDD', () => {
  beforeEach(() => {
    insightsInvoke.mockReset();
    semanticInvoke.mockReset();

    insightsInvoke.mockResolvedValue({
      intent: 'simulator',
      results: { status: 'Insights generated successfully' },
      auditTrail: ['insights-ok'],
      finalResponse: 'Insights for simulator delivered.',
    });

    semanticInvoke.mockResolvedValue({
      request: 'Model EASL schema alignment for trial metadata',
      plan: { tasks: [{ agentIntent: 'modeling', objective: 'Define schema' }] },
      results: { modeling: 'Schema draft complete' },
      auditTrail: ['semantic-ok'],
      finalResponse: 'Semantic synthesis complete.',
    });
  });

  it('routes Insights through insightsGraph and removes migration stub response', async () => {
    const result = await insightsPlatformOrchestrator.generateText('Simulate throughput risk for Blackwell manufacturing', { threadId: 't-insights' });

    expect(insightsInvoke).toHaveBeenCalledTimes(1);
    const [state, options] = insightsInvoke.mock.calls[0];
    expect(options?.configurable?.thread_id).toBe('t-insights');
    expect(state.messages?.length).toBe(1);
    expect(result.text).toContain('Insights for simulator delivered');
    expect(result.text).not.toContain('pending migration to LangGraph');
  });

  it('routes Semantic through semanticGraph and returns graph synthesis result', async () => {
    const result = await semanticPlatformOrchestrator.generateText('Model EASL schema alignment for trial metadata', { threadId: 't-semantic' });

    expect(semanticInvoke).toHaveBeenCalledTimes(1);
    const [state, options] = semanticInvoke.mock.calls[0];
    expect(options?.configurable?.thread_id).toBe('t-semantic');
    expect(state.request).toContain('EASL schema');
    expect(result.text).toContain('Semantic synthesis complete');
    expect(result.text).not.toContain('pending migration to LangGraph');
  });
});
