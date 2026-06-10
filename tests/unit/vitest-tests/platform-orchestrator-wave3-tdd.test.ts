import { describe, it, expect, vi, beforeEach } from 'vitest';

const { evidenceInvoke, teamInvoke } = vi.hoisted(() => ({
  evidenceInvoke: vi.fn(),
  teamInvoke: vi.fn(),
}));

vi.mock('@/packages/core/agents/src/orchestration/evidence-graph', () => ({
  evidenceGraph: { invoke: evidenceInvoke },
}));

vi.mock('@/packages/core/agents/src/orchestration/team-graph', () => ({
  teamGraph: { invoke: teamInvoke },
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

vi.mock('@/packages/core/agents/src/platform-agents', () => ({
  registerEvidenceAgent: vi.fn(),
  registerTeamAgent: vi.fn(),
  platformAgents: {},
}));

import { evidencePlatformOrchestrator } from '@/packages/core/agents/src/evidence-orchestrator';
import { teamOrchestrator } from '@/packages/core/agents/src/team-orchestrator';

describe('Platform Orchestrator Wave3 TDD', () => {
  beforeEach(() => {
    evidenceInvoke.mockReset();
    teamInvoke.mockReset();

    evidenceInvoke.mockResolvedValue({
      request: 'Design an RWE protocol for COPD cohort retention',
      intent: 'design',
      results: { design: { scenarioCount: 3 } },
      auditTrail: ['evidence-ok'],
      finalResponse: 'Evidence protocol design completed.',
    });

    teamInvoke.mockResolvedValue({
      directive: 'Coordinate quality, policy, and access checks for launch readiness',
      plan: [{ id: '1', agentId: 'quality', task: 'Assess data quality' }],
      results: { '1': { text: 'Quality complete' } },
      metrics: { latency: 42, stepCount: 1 },
      auditTrail: ['team-ok'],
      finalResponse: 'Team orchestration completed.',
      summary: 'Team orchestration completed.',
    });
  });

  it('routes Evidence through evidenceGraph and removes migration stub response', async () => {
    const result = await evidencePlatformOrchestrator.generateText('Design an RWE protocol for COPD cohort retention', { threadId: 't-evidence' });

    expect(evidenceInvoke).toHaveBeenCalledTimes(1);
    const [state, options] = evidenceInvoke.mock.calls[0];
    expect(options?.configurable?.thread_id).toBe('t-evidence');
    expect(state.request).toContain('COPD cohort');
    expect(result.text).toContain('Evidence protocol design completed');
    expect(result.text).not.toContain('pending migration to LangGraph');
  });

  it('routes Team through teamGraph and returns synthesized orchestration output', async () => {
    const result = await teamOrchestrator.generateText('Coordinate quality, policy, and access checks for launch readiness', { threadId: 't-team' } as any);

    expect(teamInvoke).toHaveBeenCalledTimes(1);
    const [state, options] = teamInvoke.mock.calls[0];
    expect(options?.configurable?.thread_id).toBe('t-team');
    expect(state.directive).toContain('launch readiness');
    expect(result.text).toContain('Team orchestration completed');
    expect(result.text).not.toContain('pending migration to LangGraph');
  });
});
