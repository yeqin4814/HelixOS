import { describe, it, expect } from "vitest"
import {
  isStrategyDispositionAction,
  strategyDispositionLabel,
  STRATEGY_DISPOSITION_ACTIONS,
} from "@/lib/domain/partnerships/strategy-disposition"

describe("isStrategyDispositionAction — server-boundary guard", () => {
  it("accepts exactly the four known actions", () => {
    expect(isStrategyDispositionAction("reuse-internal")).toBe(true)
    expect(isStrategyDispositionAction("source-externally")).toBe(true)
    expect(isStrategyDispositionAction("commission-ffp")).toBe(true)
    expect(isStrategyDispositionAction("defer-watch")).toBe(true)
  })

  it("rejects unknown strings and non-strings", () => {
    expect(isStrategyDispositionAction("delete-all")).toBe(false)
    expect(isStrategyDispositionAction("")).toBe(false)
    expect(isStrategyDispositionAction(null)).toBe(false)
    expect(isStrategyDispositionAction(undefined)).toBe(false)
    expect(isStrategyDispositionAction(42)).toBe(false)
    expect(isStrategyDispositionAction({ action: "reuse-internal" })).toBe(false)
  })

  it("the action metadata set matches the validated action ids exactly", () => {
    for (const a of STRATEGY_DISPOSITION_ACTIONS) {
      expect(isStrategyDispositionAction(a.id)).toBe(true)
      expect(strategyDispositionLabel(a.id)).toBe(a.label)
    }
    expect(STRATEGY_DISPOSITION_ACTIONS).toHaveLength(4)
  })
})
