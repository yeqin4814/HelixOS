import { promises as fs } from "fs"
import * as path from "path"
import {
  qualityPulseSchema,
  defaultQualityPulse,
  type QualityPulse,
} from "./pulse-types"

/**
 * Disk-backed quality pulse store. Pure I/O — no agent calls, no business
 * logic. Mirrors the command-center pulse store (M8 Phase 4).
 *
 * Default location is `.planning/heartbeats/quality/pulse.json`, overridable
 * via `QUALITY_PULSE_FILE` for tests or alternate envs.
 */

const DEFAULT_PULSE_PATH = ".planning/heartbeats/quality/pulse.json"

export function qualityPulseFilePath(): string {
  const override = process.env.QUALITY_PULSE_FILE
  if (override && override.trim().length > 0) return path.resolve(override.trim())
  return path.resolve(process.cwd(), DEFAULT_PULSE_PATH)
}

export async function readQualityPulse(now: Date = new Date()): Promise<QualityPulse> {
  const file = qualityPulseFilePath()
  let raw: string
  try {
    raw = await fs.readFile(file, "utf-8")
  } catch (err: any) {
    if (err?.code === "ENOENT") return defaultQualityPulse(now)
    throw err
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return defaultQualityPulse(now)
  }

  const result = qualityPulseSchema.safeParse(parsed)
  if (!result.success) return defaultQualityPulse(now)

  const pulse = result.data
  const ageSeconds = Math.max(
    0,
    Math.floor((now.getTime() - new Date(pulse.ts).getTime()) / 1000)
  )
  return { ...pulse, ageSeconds, source: "live" }
}

export async function writeQualityPulse(pulse: QualityPulse): Promise<void> {
  const file = qualityPulseFilePath()
  await fs.mkdir(path.dirname(file), { recursive: true })
  const payload = { ...pulse, ageSeconds: undefined, source: undefined }
  await fs.writeFile(file, JSON.stringify(payload, null, 2) + "\n", "utf-8")
}
