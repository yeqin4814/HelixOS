import { describe, it, expect } from "vitest"
import { resolveProtocolDemoScenario } from "@/lib/agents/protocol/protocol-demo-scenarios"

describe("resolveProtocolDemoScenario", () => {
  it("matches a Phase III RCT oncology authoring intent", () => {
    const r = resolveProtocolDemoScenario("Draft a Phase III RCT protocol for an oncology therapy")
    expect(r).not.toBeNull()
    expect(r!.qualityScore).toBeGreaterThan(0)
    expect(r!.draft.length).toBeGreaterThan(0)
    expect(r!.findings.length).toBeGreaterThan(0)
  })

  it("matches an RWE comparative-effectiveness intent", () => {
    const r = resolveProtocolDemoScenario("RWE comparative effectiveness study protocol using claims data")
    expect(r).not.toBeNull()
    expect(r!.studyType).toBeDefined()
  })

  it("returns null for an unrecognized query", () => {
    expect(resolveProtocolDemoScenario("hello world")).toBeNull()
  })

  it("returns null for an empty query", () => {
    expect(resolveProtocolDemoScenario("   ")).toBeNull()
  })
})
