interface CacheEntry<T> {
  value: T
  createdAt: number
}

export class LRUCache<T> {
  private cache = new Map<string, CacheEntry<T>>()
  private maxSize: number
  private ttlMs?: number

  constructor(options: { maxSize: number; ttlMs?: number }) {
    this.maxSize = options.maxSize
    this.ttlMs = options.ttlMs
  }

  get(key: string): T | undefined {
    const entry = this.cache.get(key)
    if (!entry) return undefined
    if (this.isExpired(entry)) {
      this.cache.delete(key)
      return undefined
    }
    // Move to front by re-inserting
    this.cache.delete(key)
    this.cache.set(key, entry)
    return entry.value
  }

  set(key: string, value: T): void {
    if (this.cache.has(key)) {
      this.cache.delete(key)
    } else if (this.cache.size >= this.maxSize) {
      // Evict oldest (first key in Map)
      const oldest = this.cache.keys().next().value
      if (oldest !== undefined) this.cache.delete(oldest)
    }
    this.cache.set(key, { value, createdAt: Date.now() })
  }

  has(key: string): boolean {
    const entry = this.cache.get(key)
    if (!entry) return false
    if (this.isExpired(entry)) {
      this.cache.delete(key)
      return false
    }
    return true
  }

  delete(key: string): boolean {
    return this.cache.delete(key)
  }

  clear(): void {
    this.cache.clear()
  }

  size(): number {
    return this.cache.size
  }

  keys(): string[] {
    return Array.from(this.cache.keys())
  }

  private isExpired(entry: CacheEntry<T>): boolean {
    if (!this.ttlMs) return false
    return Date.now() - entry.createdAt >= this.ttlMs
  }
}
