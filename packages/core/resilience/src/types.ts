export type CircuitState = "closed" | "open" | "half-open"

export interface ServiceHealth {
  status: ServiceStatus
  failureCount: number
  lastFailure?: number
  circuitState: CircuitState
}

export type ServiceStatus = "healthy" | "degraded" | "down"

export interface DegradedModeConfig {
  /** Number of failures before circuit opens (service marked down) */
  failureThreshold: number
  /** Ms before an open circuit transitions to half-open */
  resetTimeoutMs: number
}
