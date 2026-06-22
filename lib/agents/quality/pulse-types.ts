import { z } from "zod"

/**
 * Quality Center pulse — the heartbeat that backs the launcher stat pills
 * (M8 Phase 4). Mirrors the command-center pulse contract so wire-format
 * knowledge lives in one place.
 *
 * The contract is the source of truth shared by:
 * - the reader API (app/api/quality/pulse/route.ts)
 * - the disk store (lib/agents/quality/pulse-store.ts)
 * - the client hook (lib/hooks/use-quality-pulse.ts)
 * - the launcher UI (app/quality/page.tsx)
 *
 * Loop engineering: state lives on disk, not in agent memory. Any process can
 * write it; any caller can read it. The agent need not be running to observe
 * the most recent pulse.
 */

export const qualityPulseSchema = z.object({
  ts: z.string().datetime({ offset: true }),
  /** Portfolio trust index (0–100). */
  trustIndex: z.number().int().min(0).max(100),
  /** Count of open quality issues across monitored assets. */
  openIssues: z.number().int().min(0),
  /** Count of assets under active quality monitoring. */
  monitoredAssets: z.number().int().min(0),
  /** Share of assets in an audit-ready state (0–100). */
  auditReadyPct: z.number().int().min(0).max(100),
  /** Stale when the writer hasn't run in this many seconds. */
  ageSeconds: z.number().min(0).optional(),
  /** `live` if read from disk; `default` if no pulse on disk yet. */
  source: z.enum(["live", "default"]).optional(),
})

export type QualityPulse = z.infer<typeof qualityPulseSchema>

export const QUALITY_PULSE_FRESHNESS_SECONDS = 300 // 5 min — older than this is stale

export function defaultQualityPulse(now: Date = new Date()): QualityPulse {
  return {
    ts: now.toISOString(),
    trustIndex: 0,
    openIssues: 0,
    monitoredAssets: 0,
    auditReadyPct: 100,
    ageSeconds: 0,
    source: "default",
  }
}

export function isQualityPulseStale(pulse: QualityPulse, now: Date = new Date()): boolean {
  const ageSec = (now.getTime() - new Date(pulse.ts).getTime()) / 1000
  return ageSec > QUALITY_PULSE_FRESHNESS_SECONDS
}
