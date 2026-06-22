import { describe, it, expect } from "vitest"
import {
  auditDataRequest,
  type DataRequest,
  type LicenseRecord,
} from "@/lib/domain/partnerships/portfolio-auditor"
import type { SchemaFingerprint } from "@/lib/domain/partnerships/schema-fingerprint"

const fp = (over: Partial<SchemaFingerprint> = {}): SchemaFingerprint => ({
  patientCount: 50_000,
  longitudinalDepthMonths: 36,
  conditionCodes: ["I25", "N18"],
  modalities: ["claims"],
  ...over,
})

const request: DataRequest = {
  label: "Cardiovascular + CKD claims for a CV drug launch",
  fingerprint: fp(),
  estimatedCost: 250_000,
}

const license = (over: Partial<LicenseRecord> = {}): LicenseRecord => ({
  assetFqn: "HelixMarketplace.Market_Access_Analytics",
  vendorFqn: "Vendor.IQVIA",
  fingerprint: fp(),
  utilization: 0.18,
  crossUseRights: "cross-functional",
  costCenter: "COMM-MKT-EU",
  ...over,
})

describe("portfolio-auditor — duplicate-spend interception (C2)", () => {
  it("INTERCEPTS when a cross-functional license covers the request", () => {
    // Broad EU claims license that fully contains the CV+CKD request.
    const broad = license({
      fingerprint: fp({
        conditionCodes: ["I25", "N18", "I10", "E11", "J44"],
        modalities: ["claims", "ehr"],
        patientCount: 2_000_000,
        longitudinalDepthMonths: 84,
      }),
    })
    const result = auditDataRequest(request, [broad])
    expect(result.decision).toBe("intercept")
    expect(result.match?.license.assetFqn).toBe(broad.assetFqn)
    expect(result.match?.overlap).toBeGreaterThanOrEqual(0.8)
    expect(result.estimatedSavings).toBe(250_000)
    expect(result.findings.join(" ")).toMatch(/reuse/i)
  })

  it("PROCEEDS but RIGHTS-BLOCKS when the overlapping license is not cross-functional", () => {
    const restricted = license({
      crossUseRights: "restricted",
      fingerprint: fp({
        conditionCodes: ["I25", "N18", "I10", "E11"],
        modalities: ["claims", "ehr"],
        patientCount: 2_000_000,
        longitudinalDepthMonths: 84,
      }),
    })
    const result = auditDataRequest(request, [restricted])
    // High overlap but rights forbid sharing → cannot intercept.
    expect(result.decision).toBe("proceed")
    expect(result.match).toBeNull()
    expect(result.estimatedSavings).toBe(0)
    expect(result.findings.join(" ")).toMatch(/rights/i)
  })

  it("PROCEEDS when no internal asset covers the need (external procurement justified)", () => {
    const unrelated = license({
      fingerprint: fp({
        conditionCodes: ["C50"],
        modalities: ["genomic"],
        patientCount: 1000,
        longitudinalDepthMonths: 12,
      }),
    })
    const result = auditDataRequest(request, [unrelated])
    expect(result.decision).toBe("proceed")
    expect(result.match).toBeNull()
    expect(result.estimatedSavings).toBe(0)
    expect(result.findings.join(" ")).toMatch(/external procurement|no internal/i)
  })

  it("picks the HIGHEST-overlap shareable candidate among several", () => {
    const partial = license({
      assetFqn: "Asset.Partial",
      fingerprint: fp({
        conditionCodes: ["I25"], // covers only 1 of 2 requested conditions
        modalities: ["claims"],
        patientCount: 2_000_000,
        longitudinalDepthMonths: 84,
      }),
    })
    const full = license({
      assetFqn: "Asset.Full",
      fingerprint: fp({
        conditionCodes: ["I25", "N18", "E11"],
        modalities: ["claims", "ehr"],
        patientCount: 2_000_000,
        longitudinalDepthMonths: 84,
      }),
    })
    const result = auditDataRequest(request, [partial, full])
    expect(result.decision).toBe("intercept")
    expect(result.match?.license.assetFqn).toBe("Asset.Full")
  })

  it("intercepts at the EXACT 0.80 overlap boundary under cross-functional rights", () => {
    // Engineered to score exactly 0.80 against the request (conditions
    // ["I25","N18"], ["claims"], 50k patients, 36mo):
    //   conditions 1 of 2 = 0.5 · 0.4 = 0.20
    //   modality   full     = 1.0 · 0.3 = 0.30
    //   scale      full     = 1.0 · 0.15 = 0.15
    //   depth      full     = 1.0 · 0.15 = 0.15  → total = 0.80
    const onBoundary = license({
      fingerprint: fp({
        conditionCodes: ["I25"], // covers 1 of the 2 requested conditions
        modalities: ["claims"],
        patientCount: 2_000_000, // ≥ request → scale coverage 1.0
        longitudinalDepthMonths: 84, // ≥ request → depth coverage 1.0
      }),
    })
    const result = auditDataRequest(request, [onBoundary])
    expect(result.match?.overlap).toBeCloseTo(0.8, 10)
    expect(result.decision).toBe("intercept") // threshold is inclusive (>= 0.8)
  })

  it("PROCEEDS just below the 0.80 boundary (0.77) — threshold is strict", () => {
    // Same as the boundary case but scale coverage drops to 0.8
    // (40k / 50k), lowering the score to 0.20 + 0.30 + 0.12 + 0.15 = 0.77.
    const belowBoundary = license({
      fingerprint: fp({
        conditionCodes: ["I25"],
        modalities: ["claims"],
        patientCount: 40_000, // 40k / 50k = 0.8 → scale coverage 0.8 · 0.15 = 0.12
        longitudinalDepthMonths: 84,
      }),
    })
    const result = auditDataRequest(request, [belowBoundary])
    expect(result.decision).toBe("proceed")
    expect(result.match).toBeNull()
  })

  it("returns proceed with empty ledger", () => {
    const result = auditDataRequest(request, [])
    expect(result.decision).toBe("proceed")
    expect(result.match).toBeNull()
    expect(result.estimatedSavings).toBe(0)
  })
})
