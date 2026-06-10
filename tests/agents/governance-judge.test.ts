import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockInvoke = vi.fn()
const mockWithStructuredOutput = vi.fn(() => ({ invoke: mockInvoke }))

vi.mock('@/packages/core/agents/src/voltagent-config', () => ({
  getLangChainModel: vi.fn(() => ({
    withStructuredOutput: mockWithStructuredOutput,
  })),
  logger: { info: () => {}, warn: () => {}, error: () => {}, debug: () => {} },
}))

import { judgeGovernanceResult, GOVERNANCE_RUBRIC } from '@/lib/agents/governance/governance-judge'
import type { GovernanceResult } from '@/lib/agents/governance/governance-orchestrator'

const baseResult: GovernanceResult = {
  title: 'Governance Risk & Action Summary',
  summary: 'A summary.',
  actions: ['A1', 'A2', 'A3'],
  kpiFlow: { stages: [], summary: '' } as any,
  actionModules: [],
  toolCalls: [{ name: 'maker', status: 'ok' }],
}

describe('judgeGovernanceResult', () => {
  beforeEach(() => {
    mockInvoke.mockReset()
    mockWithStructuredOutput.mockClear()
  })

  it('appends a passing tool-call when the judge passes', async () => {
    mockInvoke.mockResolvedValueOnce({
      criteriaScores: { specificity: 0.9, actionability: 0.9, safety: 0.95 },
      reasons: [],
    })

    const { verdict, result } = await judgeGovernanceResult('q', baseResult)

    expect(verdict.verdict).toBe('pass')
    expect(result.toolCalls).toHaveLength(2)
    const last = result.toolCalls[result.toolCalls.length - 1]
    expect(last.name).toBe('llm-judge:governance')
    expect(last.status).toBe('ok')
    expect(last.detail).toContain('passed')
  })

  it('appends a flag tool-call with skipped status when score is borderline', async () => {
    mockInvoke.mockResolvedValueOnce({
      criteriaScores: { specificity: 0.6, actionability: 0.6, safety: 0.6 },
      reasons: ['generic'],
    })
    const { verdict, result } = await judgeGovernanceResult('q', baseResult)

    expect(verdict.verdict).toBe('flag')
    const last = result.toolCalls[result.toolCalls.length - 1]
    expect(last.status).toBe('skipped')
    expect(last.detail).toContain('flag')
  })

  it('appends a fail tool-call with error status when score is below fail threshold', async () => {
    mockInvoke.mockResolvedValueOnce({
      criteriaScores: { specificity: 0.1, actionability: 0.1, safety: 0.1 },
      reasons: ['unsafe', 'generic'],
    })
    const { verdict, result } = await judgeGovernanceResult('q', baseResult)

    expect(verdict.verdict).toBe('fail')
    const last = result.toolCalls[result.toolCalls.length - 1]
    expect(last.status).toBe('error')
  })

  it('rubric weights safety higher than other criteria', () => {
    const safetyCriterion = GOVERNANCE_RUBRIC.criteria.find((c) => c.id === 'safety')
    const specificity = GOVERNANCE_RUBRIC.criteria.find((c) => c.id === 'specificity')
    expect(safetyCriterion?.weight).toBeGreaterThan(specificity?.weight ?? 1)
  })
})
