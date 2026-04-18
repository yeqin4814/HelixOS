export class RequestDeduplicator {
  private inflight = new Map<string, Promise<any>>()

  async dedupe<T>(key: string, fn: () => Promise<T>): Promise<T> {
    const existing = this.inflight.get(key)
    if (existing) return existing

    const promise = fn().finally(() => {
      this.inflight.delete(key)
    })

    this.inflight.set(key, promise)
    return promise
  }

  getInflightCount(): number {
    return this.inflight.size
  }

  isInflight(key: string): boolean {
    return this.inflight.has(key)
  }
}
