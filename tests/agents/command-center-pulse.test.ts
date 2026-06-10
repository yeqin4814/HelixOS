import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { promises as fs } from 'fs'
import * as path from 'path'
import * as os from 'os'
import {
  readPulse,
  writePulse,
  pulseFilePath,
} from '@/lib/agents/command-center/pulse-store'
import {
  defaultPulse,
  isStale,
  PULSE_FRESHNESS_SECONDS,
  commandCenterPulseSchema,
} from '@/lib/agents/command-center/pulse-types'
import { sampleMetrics } from '@/scripts/loops/command-center-pulse'

describe('command-center pulse store', () => {
  let tmpDir: string
  let tmpFile: string

  beforeEach(async () => {
    tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'cc-pulse-'))
    tmpFile = path.join(tmpDir, 'pulse.json')
    process.env.COMMAND_CENTER_PULSE_FILE = tmpFile
  })

  afterEach(async () => {
    delete process.env.COMMAND_CENTER_PULSE_FILE
    await fs.rm(tmpDir, { recursive: true, force: true })
  })

  it('writes and reads a pulse round-trip with source=live', async () => {
    const now = new Date('2026-06-10T08:00:00.000Z')
    const original = {
      ts: now.toISOString(),
      signals: 7,
      policyDrifts: 3,
      slaWindowMinutes: 14,
      auditReadyPct: 92,
    }

    await writePulse(original)
    const read = await readPulse(new Date('2026-06-10T08:00:30.000Z'))

    expect(read.signals).toBe(7)
    expect(read.policyDrifts).toBe(3)
    expect(read.slaWindowMinutes).toBe(14)
    expect(read.auditReadyPct).toBe(92)
    expect(read.source).toBe('live')
    expect(read.ageSeconds).toBe(30)
  })

  it('returns default pulse when no file exists', async () => {
    const read = await readPulse(new Date('2026-06-10T08:00:00.000Z'))
    expect(read.source).toBe('default')
    expect(read.signals).toBe(0)
    expect(read.auditReadyPct).toBe(100)
  })

  it('returns default pulse when file is malformed JSON', async () => {
    await fs.mkdir(path.dirname(tmpFile), { recursive: true })
    await fs.writeFile(tmpFile, '{not json', 'utf-8')
    const read = await readPulse()
    expect(read.source).toBe('default')
  })

  it('returns default pulse when JSON does not match schema', async () => {
    await fs.mkdir(path.dirname(tmpFile), { recursive: true })
    await fs.writeFile(tmpFile, JSON.stringify({ ts: 'not a date', signals: -1 }), 'utf-8')
    const read = await readPulse()
    expect(read.source).toBe('default')
  })

  it('isStale detects pulses older than freshness window', () => {
    const staleTs = '2026-06-10T08:00:00.000Z'
    const stale = {
      ...defaultPulse(new Date(staleTs)),
      ts: staleTs,
    }
    const now = new Date(new Date(staleTs).getTime() + (PULSE_FRESHNESS_SECONDS + 5) * 1000)
    expect(isStale(stale, now)).toBe(true)

    const fresh = { ...stale, ts: new Date(now.getTime() - 30_000).toISOString() }
    expect(isStale(fresh, now)).toBe(false)
  })

  it('pulseFilePath honours COMMAND_CENTER_PULSE_FILE override', () => {
    expect(pulseFilePath()).toBe(tmpFile)
  })
})

describe('command-center pulse sampler', () => {
  it('produces values that pass schema validation', () => {
    const sample = sampleMetrics(new Date('2026-06-10T08:00:00.000Z'))
    const parsed = commandCenterPulseSchema.safeParse(sample)
    expect(parsed.success).toBe(true)
  })

  it('produces different values across different minutes', () => {
    const a = sampleMetrics(new Date('2026-06-10T08:00:00.000Z'))
    const b = sampleMetrics(new Date('2026-06-10T08:01:00.000Z'))
    expect(a.signals !== b.signals || a.policyDrifts !== b.policyDrifts).toBe(true)
  })
})
