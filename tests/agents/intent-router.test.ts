import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockInvoke = vi.fn()
const mockWithStructuredOutput = vi.fn(() => ({ invoke: mockInvoke }))

vi.mock('@/packages/core/agents/src/voltagent-config', () => ({
  getLangChainModel: vi.fn(() => ({
    withStructuredOutput: mockWithStructuredOutput,
  })),
  logger: {
    info: () => {},
    warn: () => {},
    error: () => {},
    debug: () => {},
  },
}))

import { routeIntent, TOOL_IDS } from '@/lib/agents/command-center/intent-router'
import { getLangChainModel } from '@/packages/core/agents/src/voltagent-config'

describe('routeIntent', () => {
  beforeEach(() => {
    mockInvoke.mockReset()
    mockWithStructuredOutput.mockClear()
    ;(getLangChainModel as any).mockReturnValue({
      withStructuredOutput: mockWithStructuredOutput,
    })
  })

  it('returns the model classification when valid', async () => {
    mockInvoke.mockResolvedValueOnce({
      tool: 'requests',
      confidence: 0.9,
      rationale: 'user is asking to open the approvals queue',
    })

    const route = await routeIntent({ query: 'show me the open access approvals' })

    expect(route.tool).toBe('requests')
    expect(route.confidence).toBe(0.9)
  })

  it('returns the governance fallback when query is empty', async () => {
    const route = await routeIntent({ query: '   ' })
    expect(route.tool).toBe('governance')
    expect(mockInvoke).not.toHaveBeenCalled()
  })

  it('returns the governance fallback when model is unavailable', async () => {
    ;(getLangChainModel as any).mockReturnValueOnce(null)
    const route = await routeIntent({ query: 'anything' })
    expect(route.tool).toBe('governance')
    expect(route.confidence).toBeLessThan(0.5)
  })

  it('returns the governance fallback when the model throws repeatedly', async () => {
    mockInvoke.mockRejectedValue(new Error('upstream 500'))
    const route = await routeIntent({ query: 'anything', timeoutMs: 100 })
    expect(route.tool).toBe('governance')
  })

  it('only allows tool ids from the closed enum', async () => {
    // Verifies the contract — the schema cannot accept invented tools.
    expect(TOOL_IDS).toEqual([
      'overview',
      'mission-control',
      'requests',
      'issues',
      'scorecard',
      'governance',
    ])
  })
})
