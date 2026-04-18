import type { CircuitState } from "./types"

export interface CircuitBreakerConfig {
  failureThreshold: number
  resetTimeoutMs: number
}

export class CircuitBreaker {
  private _state: CircuitState = "closed"
  private failureCount = 0
  private lastFailureTime = 0
  private readonly config: CircuitBreakerConfig

  constructor(config: CircuitBreakerConfig) {
    this.config = config
  }

  get state(): CircuitState {
    if (this._state === "open" && this.resetTimeoutElapsed()) {
      this._state = "half-open"
    }
    return this._state
  }

  allowsRequest(): boolean {
    return this.state !== "open"
  }

  recordSuccess(): void {
    this.failureCount = 0
    this._state = "closed"
  }

  get failures(): number {
    return this.failureCount
  }

  recordFailure(): void {
    this.failureCount++
    this.lastFailureTime = Date.now()
    if (this._state === "half-open" || this.failureCount >= this.config.failureThreshold) {
      this._state = "open"
    }
  }

  private resetTimeoutElapsed(): boolean {
    return Date.now() - this.lastFailureTime >= this.config.resetTimeoutMs
  }
}
