import { describe, it, expect } from "vitest"
import {
  qualityPulseSchema,
  defaultQualityPulse,
  isQualityPulseStale,
  QUALITY_PULSE_FRESHNESS_SECONDS,
} from "@/lib/agents/quality/pulse-types"

describe("quality pulse-types (M8 Phase 4)", () => {
  it("defaultQualityPulse is schema-valid and marked as default source", () => {
    const pulse = defaultQualityPulse()
    const parsed = qualityPulseSchema.safeParse(pulse)
    expect(parsed.success).toBe(true)
    expect(pulse.source).toBe("default")
    expect(pulse.trustIndex).toBe(0)
    expect(pulse.auditReadyPct).toBe(100)
  })

  it("rejects out-of-range trustIndex", () => {
    const bad = { ...defaultQualityPulse(), trustIndex: 150 }
    expect(qualityPulseSchema.safeParse(bad).success).toBe(false)
  })

  it("rejects negative counts", () => {
    const bad = { ...defaultQualityPulse(), openIssues: -1 }
    expect(qualityPulseSchema.safeParse(bad).success).toBe(false)
  })

  it("isQualityPulseStale is false for a fresh pulse", () => {
    const now = new Date("2026-06-10T12:00:00.000Z")
    const fresh = { ...defaultQualityPulse(now), ts: now.toISOString() }
    expect(isQualityPulseStale(fresh, now)).toBe(false)
  })

  it("isQualityPulseStale is true past the freshness window", () => {
    const now = new Date("2026-06-10T12:00:00.000Z")
    const old = new Date(now.getTime() - (QUALITY_PULSE_FRESHNESS_SECONDS + 60) * 1000)
    const stale = { ...defaultQualityPulse(old), ts: old.toISOString() }
    expect(isQualityPulseStale(stale, now)).toBe(true)
  })
})
