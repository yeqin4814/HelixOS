import { describe, it, expect, beforeEach, vi, afterEach } from "vitest"
import {
  DegradedModeManager,
  withDegradedFallback,
} from "@/lib/resilience/degraded-mode"
import { CircuitBreaker } from "@/lib/resilience/circuit-breaker"
import type {
  ServiceStatus,
  ServiceHealth,
  DegradedModeConfig,
} from "@/lib/resilience/types"

// ---------------------------------------------------------------------------
// CircuitBreaker
// ---------------------------------------------------------------------------
describe("CircuitBreaker", () => {
  let breaker: CircuitBreaker

  beforeEach(() => {
    vi.useFakeTimers()
    breaker = new CircuitBreaker({ failureThreshold: 3, resetTimeoutMs: 5000 })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("starts in closed state", () => {
    expect(breaker.state).toBe("closed")
  })

  it("stays closed when failures are below threshold", () => {
    breaker.recordFailure()
    breaker.recordFailure()
    expect(breaker.state).toBe("closed")
  })

  it("opens after reaching failure threshold", () => {
    breaker.recordFailure()
    breaker.recordFailure()
    breaker.recordFailure()
    expect(breaker.state).toBe("open")
  })

  it("transitions to half-open after reset timeout", () => {
    breaker.recordFailure()
    breaker.recordFailure()
    breaker.recordFailure()
    expect(breaker.state).toBe("open")

    vi.advanceTimersByTime(5000)
    expect(breaker.state).toBe("half-open")
  })

  it("closes on success from half-open", () => {
    breaker.recordFailure()
    breaker.recordFailure()
    breaker.recordFailure()
    vi.advanceTimersByTime(5000)
    expect(breaker.state).toBe("half-open")

    breaker.recordSuccess()
    expect(breaker.state).toBe("closed")
  })

  it("re-opens on failure from half-open", () => {
    breaker.recordFailure()
    breaker.recordFailure()
    breaker.recordFailure()
    vi.advanceTimersByTime(5000)
    expect(breaker.state).toBe("half-open")

    breaker.recordFailure()
    expect(breaker.state).toBe("open")
  })

  it("resets failure count on success in closed state", () => {
    breaker.recordFailure()
    breaker.recordFailure()
    breaker.recordSuccess()
    // Should need 3 more failures to open, not 1
    breaker.recordFailure()
    breaker.recordFailure()
    expect(breaker.state).toBe("closed")
    breaker.recordFailure()
    expect(breaker.state).toBe("open")
  })

  it("allowsRequest returns false when open", () => {
    breaker.recordFailure()
    breaker.recordFailure()
    breaker.recordFailure()
    expect(breaker.allowsRequest()).toBe(false)
  })

  it("allowsRequest returns true when closed or half-open", () => {
    expect(breaker.allowsRequest()).toBe(true)
    breaker.recordFailure()
    breaker.recordFailure()
    breaker.recordFailure()
    vi.advanceTimersByTime(5000)
    expect(breaker.allowsRequest()).toBe(true)
  })
})

// ---------------------------------------------------------------------------
// DegradedModeManager
// ---------------------------------------------------------------------------
describe("DegradedModeManager", () => {
  let manager: DegradedModeManager

  beforeEach(() => {
    vi.useFakeTimers()
    manager = new DegradedModeManager({
      failureThreshold: 3,
      resetTimeoutMs: 5000,
    })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("reports healthy for unknown services", () => {
    const status = manager.getServiceStatus()
    expect(status).toEqual({})
  })

  it("registers a service as healthy initially", () => {
    manager.registerService("pubmed")
    const status = manager.getServiceStatus()
    expect(status.pubmed).toMatchObject({ status: "healthy" })
  })

  it("transitions to degraded after failures below threshold", () => {
    manager.registerService("pubmed")
    manager.recordFailure("pubmed")
    manager.recordFailure("pubmed")
    expect(manager.getServiceStatus().pubmed.status).toBe("degraded")
  })

  it("transitions to down after reaching failure threshold", () => {
    manager.registerService("pubmed")
    manager.recordFailure("pubmed")
    manager.recordFailure("pubmed")
    manager.recordFailure("pubmed")
    expect(manager.getServiceStatus().pubmed.status).toBe("down")
  })

  it("recovers to healthy on success", () => {
    manager.registerService("pubmed")
    manager.recordFailure("pubmed")
    manager.recordFailure("pubmed")
    manager.recordFailure("pubmed")
    expect(manager.getServiceStatus().pubmed.status).toBe("down")

    vi.advanceTimersByTime(5000)
    manager.recordSuccess("pubmed")
    expect(manager.getServiceStatus().pubmed.status).toBe("healthy")
  })

  it("tracks multiple services independently", () => {
    manager.registerService("pubmed")
    manager.registerService("clinicaltrials")
    manager.recordFailure("pubmed")
    manager.recordFailure("pubmed")
    manager.recordFailure("pubmed")
    expect(manager.getServiceStatus().pubmed.status).toBe("down")
    expect(manager.getServiceStatus().clinicaltrials.status).toBe("healthy")
  })

  it("getHealthResult integrates with HealthResult shape", () => {
    manager.registerService("pubmed")
    manager.recordFailure("pubmed")
    manager.recordFailure("pubmed")
    manager.recordFailure("pubmed")

    const result = manager.getHealthResult()
    expect(result.status).toBe("degraded")
    expect(result.checks.pubmed).toMatchObject({ status: "error" })
  })

  it("getHealthResult returns healthy when all services are up", () => {
    manager.registerService("pubmed")
    manager.registerService("llm")
    const result = manager.getHealthResult()
    expect(result.status).toBe("healthy")
    expect(result.checks.pubmed).toMatchObject({ status: "ok" })
    expect(result.checks.llm).toMatchObject({ status: "ok" })
  })
})

// ---------------------------------------------------------------------------
// withDegradedFallback
// ---------------------------------------------------------------------------
describe("withDegradedFallback", () => {
  let manager: DegradedModeManager

  beforeEach(() => {
    vi.useFakeTimers()
    manager = new DegradedModeManager({
      failureThreshold: 2,
      resetTimeoutMs: 5000,
    })
    manager.registerService("pubmed")
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("calls the primary function when service is healthy", async () => {
    const primary = vi.fn().mockResolvedValue("live-data")
    const fallback = vi.fn().mockResolvedValue("cached-data")

    const result = await withDegradedFallback(manager, "pubmed", primary, fallback)
    expect(result).toBe("live-data")
    expect(primary).toHaveBeenCalled()
    expect(fallback).not.toHaveBeenCalled()
  })

  it("calls fallback when service is down", async () => {
    manager.recordFailure("pubmed")
    manager.recordFailure("pubmed")
    expect(manager.getServiceStatus().pubmed.status).toBe("down")

    const primary = vi.fn().mockResolvedValue("live-data")
    const fallback = vi.fn().mockResolvedValue("cached-data")

    const result = await withDegradedFallback(manager, "pubmed", primary, fallback)
    expect(result).toBe("cached-data")
    expect(primary).not.toHaveBeenCalled()
    expect(fallback).toHaveBeenCalled()
  })

  it("records failure and falls back when primary throws", async () => {
    const primary = vi.fn().mockRejectedValue(new Error("timeout"))
    const fallback = vi.fn().mockResolvedValue("cached-data")

    const result = await withDegradedFallback(manager, "pubmed", primary, fallback)
    expect(result).toBe("cached-data")
    expect(manager.getServiceStatus().pubmed.status).toBe("degraded")
  })

  it("records success when primary succeeds", async () => {
    // Put service in degraded first
    manager.recordFailure("pubmed")
    expect(manager.getServiceStatus().pubmed.status).toBe("degraded")

    const primary = vi.fn().mockResolvedValue("live-data")
    const fallback = vi.fn().mockResolvedValue("cached-data")

    const result = await withDegradedFallback(manager, "pubmed", primary, fallback)
    expect(result).toBe("live-data")
    expect(manager.getServiceStatus().pubmed.status).toBe("healthy")
  })

  it("throws if both primary and fallback fail", async () => {
    const primary = vi.fn().mockRejectedValue(new Error("primary fail"))
    const fallback = vi.fn().mockRejectedValue(new Error("fallback fail"))

    await expect(
      withDegradedFallback(manager, "pubmed", primary, fallback)
    ).rejects.toThrow("fallback fail")
  })
})
