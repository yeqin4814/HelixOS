import { describe, it, expect, vi } from 'vitest'
import { prefetchComponent } from '@/lib/lazy/prefetch'

describe('prefetchComponent', () => {
  it('calls the loader', async () => {
    vi.useFakeTimers()
    const loader = vi.fn().mockResolvedValue({ default: () => null })
    prefetchComponent(loader)
    await vi.advanceTimersByTimeAsync(0)
    expect(loader).toHaveBeenCalled()
    vi.useRealTimers()
  })

  it("doesn't throw if loader rejects", async () => {
    vi.useFakeTimers()
    const loader = vi.fn().mockRejectedValue(new Error('fail'))
    expect(() => prefetchComponent(loader)).not.toThrow()
    await vi.advanceTimersByTimeAsync(0)
    expect(loader).toHaveBeenCalled()
    vi.useRealTimers()
  })
})
