import { describe, it, expect } from "vitest"
import {
  phaseStep,
  phaseLabel,
  phaseLabelSequence,
  emitPhase,
  type DataCouncilStreamEvent,
} from "@/lib/agents/data-council/stream-contract"

describe("stream-contract — per-family phase labels (H2)", () => {
  it("keeps phase keys/steps identical across families", () => {
    expect(phaseStep("intake")).toBe(1)
    expect(phaseStep("complete")).toBe(5)
    expect(phaseLabelSequence("alliance")).toHaveLength(5)
    expect(phaseLabelSequence("portfolio")).toHaveLength(5)
  })

  it("narrates alliance runs in vendor-partnership vocabulary", () => {
    expect(phaseLabel("alliance", "evaluating")).toMatch(/vendor/i)
    expect(phaseLabel("alliance", "synthesizing")).toMatch(/alliance/i)
  })

  it("narrates portfolio runs WITHOUT vendor/alliance copy (the H2 fix)", () => {
    const labels = phaseLabelSequence("portfolio")
    expect(labels.join(" ")).not.toMatch(/vendor/i)
    expect(labels.join(" ")).not.toMatch(/alliance/i)
    expect(phaseLabel("portfolio", "evaluating")).toMatch(/portfolio/i)
  })

  it("emitPhase emits the family-correct label", () => {
    const events: DataCouncilStreamEvent[] = []
    emitPhase("portfolio", (e) => events.push(e), "evaluating")
    expect(events[0]).toMatchObject({
      type: "phase",
      phase: "evaluating",
      step: 3,
    })
    if (events[0].type === "phase") {
      expect(events[0].label).not.toMatch(/vendor/i)
    }
  })
})
