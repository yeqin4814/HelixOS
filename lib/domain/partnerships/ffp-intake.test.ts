import { describe, it, expect } from "vitest"
import {
  clarifyFitRequest,
  assessFfpGap,
  DIMENSION_ATTENTION_BAR,
  type FitRequest,
} from "@/lib/domain/partnerships/ffp-intake"

describe("clarifyFitRequest — conversational intake (C3)", () => {
  it("extracts both TA and use case from an explicit query", () => {
    const result = clarifyFitRequest(
      "Is our oncology data fit for a synthetic control arm?"
    )
    expect("needsClarification" in result).toBe(false)
    const req = result as FitRequest
    expect(req.ta).toBe("oncology")
    expect(req.useCase).toBe("synthetic-control-arm")
    expect(req.inferredUseCase).toBe(false)
  })

  it("infers a default use case when only the TA is given (the vague-intent demo)", () => {
    const result = clarifyFitRequest("I need oncology data")
    expect("needsClarification" in result).toBe(false)
    const req = result as FitRequest
    expect(req.ta).toBe("oncology")
    expect(req.useCase).toBe("synthetic-control-arm") // the curated default for oncology
    expect(req.inferredUseCase).toBe(true)
  })

  it("asks for clarification when no therapeutic area can be extracted", () => {
    const result = clarifyFitRequest("can you help me with some data?")
    expect("needsClarification" in result).toBe(true)
    if ("needsClarification" in result) {
      expect(result.ta).toBeNull()
      expect(result.prompt.length).toBeGreaterThan(0)
    }
  })
})

describe("assessFfpGap — delegates the verdict to /quality (C3)", () => {
  it("returns quality's UNFIT verdict for the oncology SCA gap and flags longitudinal as weakest", () => {
    const req = clarifyFitRequest("oncology synthetic control arm") as FitRequest
    const gap = assessFfpGap(req)
    expect(gap).not.toBeNull()
    if (!gap) return
    // The verdict + score come from quality's calculateFitScore (verdict boundary).
    expect(gap.verdict).toBe("UNFIT")
    expect(gap.score).toBeLessThan(60)
    // Data Council only computes the gap presentation: which dimensions are weak.
    expect(gap.weakest).toContain("longitudinalCoverage")
    expect(
      gap.dimensions.every(
        (d) => d.weak === d.score < DIMENSION_ATTENTION_BAR
      )
    ).toBe(true)
  })

  it("returns a passing verdict with no weak dimensions for a strong asset", () => {
    const req = clarifyFitRequest("cardiovascular rwe safety monitoring") as FitRequest
    const gap = assessFfpGap(req)
    expect(gap).not.toBeNull()
    if (!gap) return
    expect(["FIT", "CONDITIONAL"]).toContain(gap.verdict)
    expect(gap.weakest).toHaveLength(0)
  })

  it("returns null when no internal measurement exists for the clarified request", () => {
    const req: FitRequest = {
      ta: "rare-disease",
      useCase: "hcp-segmentation", // no fixture for this combo
      regulatoryFrameId: "internal-sop",
      rawQuery: "test",
      inferredUseCase: false,
    }
    expect(assessFfpGap(req)).toBeNull()
  })

  it("propagates quality's gate-induced UNFIT when intrinsic index is unmeasured", () => {
    // rare-disease:natural-history fixture has intrinsicIndex: null → quality
    // GATES the verdict to UNFIT regardless of the fit dimensions. Verdict
    // boundary: Data Council surfaces quality's gateReason, never decides it.
    const req = clarifyFitRequest("rare disease natural history") as FitRequest
    const gap = assessFfpGap(req)
    expect(gap).not.toBeNull()
    if (!gap) return
    expect(gap.verdict).toBe("UNFIT")
    expect(gap.gateReason).toBeTruthy()
  })
})
