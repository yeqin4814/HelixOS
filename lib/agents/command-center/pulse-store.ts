import { promises as fs } from 'fs'
import * as path from 'path'
import {
  commandCenterPulseSchema,
  defaultPulse,
  type CommandCenterPulse,
} from './pulse-types'

/**
 * Disk-backed pulse store. Pure I/O — no agent calls, no business logic.
 *
 * Default location is `.planning/heartbeats/command-center/pulse.json`,
 * overridable via `COMMAND_CENTER_PULSE_FILE` for tests or alternate envs.
 */

const DEFAULT_PULSE_PATH = '.planning/heartbeats/command-center/pulse.json'

export function pulseFilePath(): string {
  const override = process.env.COMMAND_CENTER_PULSE_FILE
  if (override && override.trim().length > 0) return path.resolve(override.trim())
  return path.resolve(process.cwd(), DEFAULT_PULSE_PATH)
}

export async function readPulse(now: Date = new Date()): Promise<CommandCenterPulse> {
  const file = pulseFilePath()
  let raw: string
  try {
    raw = await fs.readFile(file, 'utf-8')
  } catch (err: any) {
    if (err?.code === 'ENOENT') return defaultPulse(now)
    throw err
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return defaultPulse(now)
  }

  const result = commandCenterPulseSchema.safeParse(parsed)
  if (!result.success) return defaultPulse(now)

  const pulse = result.data
  const ageSeconds = Math.max(0, Math.floor(
    (now.getTime() - new Date(pulse.ts).getTime()) / 1000,
  ))
  return { ...pulse, ageSeconds, source: 'live' }
}

export async function writePulse(pulse: CommandCenterPulse): Promise<void> {
  const file = pulseFilePath()
  await fs.mkdir(path.dirname(file), { recursive: true })
  const payload = { ...pulse, ageSeconds: undefined, source: undefined }
  await fs.writeFile(file, JSON.stringify(payload, null, 2) + '\n', 'utf-8')
}
