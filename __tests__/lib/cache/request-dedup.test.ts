import { describe, it, expect, vi } from 'vitest'
import { RequestDeduplicator } from '@/lib/cache/request-dedup'

describe('RequestDeduplicator', () => {
  it('returns result from fn', async () => {
    const dedup = new RequestDeduplicator()
    const result = await dedup.dedupe('key', () => Promise.resolve(42))
    expect(result).toBe(42)
  })

  it('deduplicates concurrent requests with same key', async () => {
    const dedup = new RequestDeduplicator()
    const fn = vi.fn(() => new Promise<string>((resolve) => setTimeout(() => resolve('result'), 100)))

    const p1 = dedup.dedupe('key', fn)
    const p2 = dedup.dedupe('key', fn)

    const [r1, r2] = await Promise.all([p1, p2])
    expect(r1).toBe('result')
    expect(r2).toBe('result')
    expect(fn).toHaveBeenCalledTimes(1)
  })

  it('different keys run independently', async () => {
    const dedup = new RequestDeduplicator()
    const fn1 = vi.fn(() => Promise.resolve('a'))
    const fn2 = vi.fn(() => Promise.resolve('b'))

    const [r1, r2] = await Promise.all([
      dedup.dedupe('key1', fn1),
      dedup.dedupe('key2', fn2),
    ])

    expect(r1).toBe('a')
    expect(r2).toBe('b')
    expect(fn1).toHaveBeenCalledTimes(1)
    expect(fn2).toHaveBeenCalledTimes(1)
  })

  it('after resolution, subsequent calls create new request', async () => {
    const dedup = new RequestDeduplicator()
    let callCount = 0
    const fn = () => Promise.resolve(++callCount)

    const r1 = await dedup.dedupe('key', fn)
    const r2 = await dedup.dedupe('key', fn)

    expect(r1).toBe(1)
    expect(r2).toBe(2)
  })

  it('errors are propagated to all waiters', async () => {
    const dedup = new RequestDeduplicator()
    const error = new Error('fail')
    const fn = vi.fn(() => Promise.reject(error))

    const p1 = dedup.dedupe('key', fn)
    const p2 = dedup.dedupe('key', fn)

    await expect(p1).rejects.toThrow('fail')
    await expect(p2).rejects.toThrow('fail')
    expect(fn).toHaveBeenCalledTimes(1)
  })

  it('getInflightCount tracks correctly', async () => {
    const dedup = new RequestDeduplicator()
    expect(dedup.getInflightCount()).toBe(0)

    let resolve!: (v: string) => void
    const fn = () => new Promise<string>((r) => { resolve = r })

    const p = dedup.dedupe('key', fn)
    expect(dedup.getInflightCount()).toBe(1)

    resolve('done')
    await p
    expect(dedup.getInflightCount()).toBe(0)
  })

  it('isInflight returns correct state', async () => {
    const dedup = new RequestDeduplicator()
    expect(dedup.isInflight('key')).toBe(false)

    let resolve!: (v: string) => void
    const fn = () => new Promise<string>((r) => { resolve = r })

    const p = dedup.dedupe('key', fn)
    expect(dedup.isInflight('key')).toBe(true)

    resolve('done')
    await p
    expect(dedup.isInflight('key')).toBe(false)
  })
})
