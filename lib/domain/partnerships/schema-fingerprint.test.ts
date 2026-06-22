import { describe, it, expect } from "vitest"
import {
  computeReuseOverlap,
  isReuseCandidate,
  REUSE_OVERLAP_THRESHOLD,
  OVERLAP_WEIGHTS,
  type SchemaFingerprint,
} from "@/lib/domain/partnerships/schema-fingerprint"

const fp = (over: Partial<SchemaFingerprint> = {}): SchemaFingerprint => ({
  patientCount: 100_000,
  longitudinalDepthMonths: 60,
  conditionCodes: ["I20", "I25"],
  modalities: ["claims", "ehr"],
  ...over,
})

describe("schema-fingerprint — reuse overlap (C1)", () => {
  it("scores an identical candidate as full coverage (1.0)", () => {
    const f = fp()
    expect(computeReuseOverlap(f, f)).toBeCloseTo(1, 10)
    expect(isReuseCandidate(f, f)).toBe(true)
  })

  it("scores a disjoint candidate near zero and rejects reuse", () => {
    const request = fp({ conditionCodes: ["I20"], modalities: ["claims"], patientCount: 100, longitudinalDepthMonths: 60 })
    const candidate = fp({ conditionCodes: ["C50"], modalities: ["genomic"], patientCount: 0, longitudinalDepthMonths: 0 })
    expect(computeReuseOverlap(request, candidate)).toBeCloseTo(0, 10)
    expect(isReuseCandidate(request, candidate)).toBe(false)
  })

  it("treats coverage as DIRECTIONAL — a broad candidate covers a narrow request", () => {
    // Request: CV + CKD comorbidity claims, modest cohort.
    const request = fp({
      conditionCodes: ["I25", "N18"],
      modalities: ["claims"],
      patientCount: 50_000,
      longitudinalDepthMonths: 36,
    })
    // Candidate: huge European claims license that already contains the CKD cohort.
    const broadCandidate = fp({
      conditionCodes: ["I25", "N18", "E11", "I10", "J44"],
      modalities: ["claims", "ehr"],
      patientCount: 2_000_000,
      longitudinalDepthMonths: 84,
    })
    // Candidate fully covers the request's conditions + modality + scale + depth.
    expect(computeReuseOverlap(request, broadCandidate)).toBeCloseTo(1, 10)
    expect(isReuseCandidate(request, broadCandidate)).toBe(true)

    // ...but the reverse is NOT full: the broad request is only partly covered by the narrow one.
    expect(computeReuseOverlap(broadCandidate, request)).toBeLessThan(1)
  })

  it("caps magnitude coverage at 1 (excess scale/depth adds no extra credit)", () => {
    const request = fp({ conditionCodes: [], modalities: [], patientCount: 1000, longitudinalDepthMonths: 12 })
    const candidate = fp({ conditionCodes: [], modalities: [], patientCount: 10_000, longitudinalDepthMonths: 120 })
    // Empty condition/modality requests are vacuously covered (1); scale & depth capped at 1 → overall 1.
    expect(computeReuseOverlap(request, candidate)).toBeCloseTo(1, 10)
  })

  it("penalizes an under-scaled candidate proportionally", () => {
    const request = fp({ conditionCodes: [], modalities: [], patientCount: 100_000, longitudinalDepthMonths: 60 })
    // Candidate has half the cohort and half the depth.
    const candidate = fp({ conditionCodes: [], modalities: [], patientCount: 50_000, longitudinalDepthMonths: 30 })
    const score = computeReuseOverlap(request, candidate)
    // condition(1)*.4 + modality(1)*.3 + scale(.5)*.15 + depth(.5)*.15 = 0.85
    expect(score).toBeCloseTo(0.85, 10)
  })

  it("normalizes codes case-insensitively and ignores blanks/dupes", () => {
    const request = fp({ conditionCodes: ["i25", " I25 ", ""], modalities: ["Claims"], patientCount: 0, longitudinalDepthMonths: 0 })
    const candidate = fp({ conditionCodes: ["I25"], modalities: ["CLAIMS"], patientCount: 0, longitudinalDepthMonths: 0 })
    // De-duped request condition {I25} fully covered; modality {CLAIMS} covered; magnitudes unconstrained.
    expect(computeReuseOverlap(request, candidate)).toBeCloseTo(1, 10)
  })

  it("partial condition coverage lands just under the reuse threshold", () => {
    // Request needs 3 conditions; candidate covers 2 of 3 → conditionCoverage = 2/3.
    const request = fp({
      conditionCodes: ["I25", "N18", "E11"],
      modalities: ["claims"],
      patientCount: 50_000,
      longitudinalDepthMonths: 36,
    })
    const candidate = fp({
      conditionCodes: ["I25", "N18"],
      modalities: ["claims"],
      patientCount: 50_000,
      longitudinalDepthMonths: 36,
    })
    // (2/3)*.4 + 1*.3 + 1*.15 + 1*.15 ≈ 0.8667 → still a reuse candidate (covers enough).
    const score = computeReuseOverlap(request, candidate)
    expect(score).toBeCloseTo(0.4 * (2 / 3) + 0.3 + 0.15 + 0.15, 10)
    expect(isReuseCandidate(request, candidate)).toBe(true)
  })

  it("exposes the threshold and weights as named constants summing to 1", () => {
    expect(REUSE_OVERLAP_THRESHOLD).toBe(0.8)
    const sum =
      OVERLAP_WEIGHTS.condition +
      OVERLAP_WEIGHTS.modality +
      OVERLAP_WEIGHTS.scale +
      OVERLAP_WEIGHTS.depth
    expect(sum).toBeCloseTo(1, 10)
  })
})
