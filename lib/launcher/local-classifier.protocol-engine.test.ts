import { describe, expect, it } from "vitest"
import { classifyProtocolEngineIntent } from "./local-classifier"

describe("classifyProtocolEngineIntent", () => {
  it("routes approval and sign-off intents to editor", () => {
    expect(classifyProtocolEngineIntent("approve pending protocol gates")?.tool).toBe("editor")
    expect(classifyProtocolEngineIntent("prepare sign-off package")?.tool).toBe("editor")
  })

  it("routes queue and SLA intents to mission", () => {
    expect(classifyProtocolEngineIntent("show pending queue by SLA")?.tool).toBe("mission")
  })

  it("routes decision history intents to version-control", () => {
    expect(classifyProtocolEngineIntent("compare previous decision")?.tool).toBe("version-control")
  })
})
