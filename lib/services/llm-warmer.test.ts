import { beforeEach, describe, expect, it, vi } from 'vitest'

const warmModelActionMock = vi.fn(async (modelId: string) => {
  void modelId
  return { success: true, latency: 1 }
})

vi.mock('@/lib/actions/llm-warm-action', () => ({
  warmModelAction: (modelId: string) => warmModelActionMock(modelId),
}))

describe('llmWarmerService', () => {
  beforeEach(() => {
    warmModelActionMock.mockClear()
    delete process.env.OLLAMA_MODEL
    delete process.env.OLLAMA_FAST_MODEL
    delete process.env.OLLAMA_REASONING_MODEL
    vi.resetModules()
  })

  it('warms the active Ollama tiers from environment without duplicates', async () => {
    process.env.OLLAMA_MODEL = 'qwen3.5-opus:27b'
    process.env.OLLAMA_FAST_MODEL = 'gemma-4:latest'
    process.env.OLLAMA_REASONING_MODEL = 'unsloth/Qwen3.6-35B-A3B-GGUF:UD-Q4_K_M'

    const { llmWarmerService } = await import('./llm-warmer')

    await llmWarmerService.warmAll()

    expect(warmModelActionMock).toHaveBeenCalledTimes(3)
    expect(warmModelActionMock.mock.calls.map(([modelId]) => modelId)).toEqual([
      'qwen3.5-opus:27b',
      'gemma-4:latest',
      'unsloth/Qwen3.6-35B-A3B-GGUF:UD-Q4_K_M',
    ])
  })

  it('falls back to the configured default Ollama models when env is unset', async () => {
    const { llmWarmerService } = await import('./llm-warmer')

    await llmWarmerService.warmAll()

    expect(warmModelActionMock.mock.calls.map(([modelId]) => modelId)).toEqual([
      'gemma-4:latest',
      'unsloth/Qwen3.6-35B-A3B-GGUF:UD-Q4_K_M',
    ])
  })
})