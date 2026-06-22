import { describe, it, expect, beforeEach, afterEach } from "vitest"
import { promises as fs } from "fs"
import * as os from "os"
import * as path from "path"
import {
  readQualityPulse,
  writeQualityPulse,
  qualityPulseFilePath,
} from "@/lib/agents/quality/pulse-store"
import { defaultQualityPulse, type QualityPulse } from "@/lib/agents/quality/pulse-types"

describe("quality pulse-store (M8 Phase 4)", () => {
  let tmpDir: string
  let prevEnv: string | undefined

  beforeEach(async () => {
    tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "quality-pulse-"))
    prevEnv = process.env.QUALITY_PULSE_FILE
    process.env.QUALITY_PULSE_FILE = path.join(tmpDir, "pulse.json")
  })

  afterEach(async () => {
    if (prevEnv === undefined) delete process.env.QUALITY_PULSE_FILE
    else process.env.QUALITY_PULSE_FILE = prevEnv
    await fs.rm(tmpDir, { recursive: true, force: true })
  })

  it("honors the QUALITY_PULSE_FILE override", () => {
    expect(qualityPulseFilePath()).toBe(path.join(tmpDir, "pulse.json"))
  })

  it("returns a default (source=default) pulse when no file exists", async () => {
    const pulse = await readQualityPulse()
    expect(pulse.source).toBe("default")
    expect(pulse.trustIndex).toBe(0)
  })

  it("round-trips a written pulse and marks it live with an age", async () => {
    const now = new Date("2026-06-10T12:00:00.000Z")
    const written: QualityPulse = {
      ...defaultQualityPulse(now),
      ts: new Date(now.getTime() - 30_000).toISOString(),
      trustIndex: 87,
      openIssues: 4,
      monitoredAssets: 21,
      auditReadyPct: 92,
    }
    await writeQualityPulse(written)

    const read = await readQualityPulse(now)
    expect(read.source).toBe("live")
    expect(read.trustIndex).toBe(87)
    expect(read.openIssues).toBe(4)
    expect(read.monitoredAssets).toBe(21)
    expect(read.auditReadyPct).toBe(92)
    expect(read.ageSeconds).toBe(30)
  })

  it("falls back to default when the file holds malformed JSON", async () => {
    await fs.writeFile(path.join(tmpDir, "pulse.json"), "{not json", "utf-8")
    const pulse = await readQualityPulse()
    expect(pulse.source).toBe("default")
  })

  it("falls back to default when the file fails schema validation", async () => {
    await fs.writeFile(
      path.join(tmpDir, "pulse.json"),
      JSON.stringify({ ts: "2026-06-10T12:00:00.000Z", trustIndex: 999 }),
      "utf-8"
    )
    const pulse = await readQualityPulse()
    expect(pulse.source).toBe("default")
  })
})
