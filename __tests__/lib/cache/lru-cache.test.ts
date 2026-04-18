import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { LRUCache } from '@/lib/cache/lru-cache'

describe('LRUCache', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('get/set basic operations', () => {
    const cache = new LRUCache<string>({ maxSize: 3 })
    cache.set('a', 'alpha')
    cache.set('b', 'beta')
    expect(cache.get('a')).toBe('alpha')
    expect(cache.get('b')).toBe('beta')
    expect(cache.get('c')).toBeUndefined()
  })

  it('evicts oldest entry when maxSize exceeded', () => {
    const cache = new LRUCache<number>({ maxSize: 2 })
    cache.set('a', 1)
    cache.set('b', 2)
    cache.set('c', 3)
    expect(cache.get('a')).toBeUndefined()
    expect(cache.get('b')).toBe(2)
    expect(cache.get('c')).toBe(3)
    expect(cache.size()).toBe(2)
  })

  it('get moves entry to front (LRU behavior)', () => {
    const cache = new LRUCache<number>({ maxSize: 2 })
    cache.set('a', 1)
    cache.set('b', 2)
    // Access 'a' to make it recently used
    cache.get('a')
    // Now 'b' is the oldest
    cache.set('c', 3)
    expect(cache.get('b')).toBeUndefined()
    expect(cache.get('a')).toBe(1)
    expect(cache.get('c')).toBe(3)
  })

  it('has() does NOT move entry to front', () => {
    const cache = new LRUCache<number>({ maxSize: 2 })
    cache.set('a', 1)
    cache.set('b', 2)
    // has('a') should NOT refresh recency
    expect(cache.has('a')).toBe(true)
    cache.set('c', 3)
    // 'a' should be evicted because has() didn't move it to front
    expect(cache.get('a')).toBeUndefined()
    expect(cache.has('b')).toBe(true)
    expect(cache.has('c')).toBe(true)
  })

  it('TTL expiration', () => {
    const cache = new LRUCache<string>({ maxSize: 10, ttlMs: 1000 })
    cache.set('a', 'value')
    expect(cache.get('a')).toBe('value')

    vi.advanceTimersByTime(999)
    expect(cache.get('a')).toBe('value')

    vi.advanceTimersByTime(2)
    expect(cache.get('a')).toBeUndefined()
  })

  it('delete removes entry', () => {
    const cache = new LRUCache<string>({ maxSize: 5 })
    cache.set('a', 'alpha')
    expect(cache.delete('a')).toBe(true)
    expect(cache.get('a')).toBeUndefined()
    expect(cache.delete('nonexistent')).toBe(false)
    expect(cache.size()).toBe(0)
  })

  it('clear removes all entries', () => {
    const cache = new LRUCache<number>({ maxSize: 5 })
    cache.set('a', 1)
    cache.set('b', 2)
    cache.set('c', 3)
    cache.clear()
    expect(cache.size()).toBe(0)
    expect(cache.get('a')).toBeUndefined()
  })

  it('size() returns correct count', () => {
    const cache = new LRUCache<number>({ maxSize: 5 })
    expect(cache.size()).toBe(0)
    cache.set('a', 1)
    expect(cache.size()).toBe(1)
    cache.set('b', 2)
    expect(cache.size()).toBe(2)
    cache.delete('a')
    expect(cache.size()).toBe(1)
  })

  it('keys() returns all keys', () => {
    const cache = new LRUCache<number>({ maxSize: 5 })
    cache.set('a', 1)
    cache.set('b', 2)
    cache.set('c', 3)
    const keys = cache.keys()
    expect(keys).toHaveLength(3)
    expect(keys).toContain('a')
    expect(keys).toContain('b')
    expect(keys).toContain('c')
  })
})
