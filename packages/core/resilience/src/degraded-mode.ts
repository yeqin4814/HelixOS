import type { HealthCheck, HealthResult } from "@/lib/health"
import type { DegradedModeConfig, ServiceHealth, ServiceStatus } from "./types"
import { CircuitBreaker } from "./circuit-breaker"

export class DegradedModeManager {
  private services = new Map<string, CircuitBreaker>()
  private readonly config: DegradedModeConfig

  constructor(config: DegradedModeConfig) {
    this.config = config
  }

  registerService(name: string): void {
    if (!this.services.has(name)) {
      this.services.set(
        name,
        new CircuitBreaker({
          failureThreshold: this.config.failureThreshold,
          resetTimeoutMs: this.config.resetTimeoutMs,
        })
      )
    }
  }

  recordFailure(name: string): void {
    this.ensureService(name).recordFailure()
  }

  recordSuccess(name: string): void {
    this.ensureService(name).recordSuccess()
  }

  getServiceStatus(): Record<string, ServiceHealth> {
    const result: Record<string, ServiceHealth> = {}
    for (const [name, breaker] of this.services) {
      result[name] = {
        status: this.deriveStatus(breaker),
        failureCount: 0, // encapsulated in breaker
        circuitState: breaker.state,
      }
    }
    return result
  }

  getHealthResult(): Pick<HealthResult, "status" | "checks"> {
    const checks: Record<string, HealthCheck> = {}
    let hasDegraded = false

    for (const [name, breaker] of this.services) {
      const s = this.deriveStatus(breaker)
      if (s === "down") {
        checks[name] = { status: "error" }
        hasDegraded = true
      } else if (s === "degraded") {
        checks[name] = { status: "error" }
        hasDegraded = true
      } else {
        checks[name] = { status: "ok" }
      }
    }

    return {
      status: hasDegraded ? "degraded" : "healthy",
      checks,
    }
  }

  private deriveStatus(breaker: CircuitBreaker): ServiceStatus {
    const state = breaker.state
    if (state === "open") return "down"
    if (state === "half-open") return "degraded"
    // Closed but with failures → degraded
    if (state === "closed" && breaker.failures > 0) return "degraded"
    return "healthy"
  }

  private ensureService(name: string): CircuitBreaker {
    if (!this.services.has(name)) {
      this.registerService(name)
    }
    return this.services.get(name)!
  }
}

/**
 * Higher-order function that executes `primaryFn` when the service is healthy,
 * falling back to `fallbackFn` when the service is down or the primary throws.
 */
export async function withDegradedFallback<T>(
  manager: DegradedModeManager,
  serviceName: string,
  primaryFn: () => Promise<T>,
  fallbackFn: () => Promise<T>
): Promise<T> {
  const status = manager.getServiceStatus()[serviceName]

  // If service is down, skip primary entirely
  if (status?.status === "down") {
    return fallbackFn()
  }

  try {
    const result = await primaryFn()
    manager.recordSuccess(serviceName)
    return result
  } catch (err) {
    manager.recordFailure(serviceName)
    return fallbackFn()
  }
}
