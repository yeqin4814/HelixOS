import { z } from 'zod'

/**
 * Command Center pulse — the heartbeat that backs the launcher stat pills.
 *
 * The contract is the source of truth shared by:
 * - the writer (scripts/loops/command-center-pulse.ts)
 * - the reader API (app/api/command-center/pulse/route.ts)
 * - the client hook (lib/hooks/use-command-center-pulse.ts)
 * - the launcher UI (app/command-center/page.tsx)
 *
 * Loop engineering: state lives on disk, not in agent memory. Any process
 * can write it; any caller can read it. The agent does not need to be
 * running to observe the most recent pulse.
 */

export const commandCenterPulseSchema = z.object({
  ts: z.string().datetime({ offset: true }),
  signals: z.number().int().min(0),
  policyDrifts: z.number().int().min(0),
  slaWindowMinutes: z.number().int().min(0),
  auditReadyPct: z.number().int().min(0).max(100),
  /** Stale when the writer hasn't run in this many seconds. */
  ageSeconds: z.number().min(0).optional(),
  /** `live` if read from disk; `default` if no pulse on disk yet. */
  source: z.enum(['live', 'default']).optional(),
})

export type CommandCenterPulse = z.infer<typeof commandCenterPulseSchema>

export const PULSE_FRESHNESS_SECONDS = 300 // 5 min — older than this is stale

export function defaultPulse(now: Date = new Date()): CommandCenterPulse {
  return {
    ts: now.toISOString(),
    signals: 0,
    policyDrifts: 0,
    slaWindowMinutes: 0,
    auditReadyPct: 100,
    ageSeconds: 0,
    source: 'default',
  }
}

export function isStale(pulse: CommandCenterPulse, now: Date = new Date()): boolean {
  const ageSec = (now.getTime() - new Date(pulse.ts).getTime()) / 1000
  return ageSec > PULSE_FRESHNESS_SECONDS
}
