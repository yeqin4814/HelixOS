import { describe, it, expect } from "vitest"
import {
  IN_REVIEW_SCORE_THRESHOLD,
  isReadyForReview,
  deriveInitialLifecycle,
  canTransition,
  applyManualTransition,
} from "@helix/protocol"

describe("isReadyForReview (verdict boundary)", () => {
  it("is ready when score ≥ threshold AND zero critical findings", () => {
    expect(isReadyForReview({ qualityScore: IN_REVIEW_SCORE_THRESHOLD, criticalFindingCount: 0 })).toBe(true)
  })
  it("is NOT ready when a critical finding exists, regardless of score", () => {
    expect(isReadyForReview({ qualityScore: 99, criticalFindingCount: 1 })).toBe(false)
  })
  it("is NOT ready when score is below threshold", () => {
    expect(isReadyForReview({ qualityScore: IN_REVIEW_SCORE_THRESHOLD - 1, criticalFindingCount: 0 })).toBe(false)
  })
})

describe("deriveInitialLifecycle", () => {
  it("auto-advances to in-review when the signal is met", () => {
    expect(deriveInitialLifecycle({ qualityScore: 79, criticalFindingCount: 0 })).toBe("in-review")
  })
  it("stays draft when a critical finding blocks the gate", () => {
    expect(deriveInitialLifecycle({ qualityScore: 86, criticalFindingCount: 1 })).toBe("draft")
  })
})

describe("manual transitions", () => {
  it("allows in-review → approved (operator sign-off)", () => {
    expect(canTransition("in-review", "approved")).toBe(true)
    expect(applyManualTransition("in-review", "approved")).toBe("approved")
  })
  it("does NOT allow draft → in-review manually (auto-only, signal-gated)", () => {
    expect(canTransition("draft", "in-review")).toBe(false)
    expect(() => applyManualTransition("draft", "in-review")).toThrow(/illegal/i)
  })
  it("does NOT allow draft → approved (must pass review)", () => {
    expect(canTransition("draft", "approved")).toBe(false)
  })
  it("allows archiving from any non-archived state", () => {
    expect(canTransition("draft", "archived")).toBe(true)
    expect(canTransition("in-review", "archived")).toBe(true)
    expect(canTransition("approved", "archived")).toBe(true)
  })
  it("allows no transitions out of archived (terminal)", () => {
    expect(canTransition("archived", "draft")).toBe(false)
    expect(canTransition("archived", "approved")).toBe(false)
  })
})
