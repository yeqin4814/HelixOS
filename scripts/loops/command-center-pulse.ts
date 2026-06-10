#!/usr/bin/env tsx
/**
 * Command Center pulse heartbeat.
 *
 * Writes the current state of the launcher's context pills to disk so the UI
 * can render live numbers instead of hardcoded placeholders. Designed to run
 * either as a one-shot (cron) or as a long-lived loop (--watch).
 *
 * Default cadence: 60s (configurable via --interval).
 *
 * Today this emits deterministic-but-jittered sample values so the wire is
 * visible end-to-end. The function `sampleMetrics()` is the single point to
 * swap in real data sources (FAERS signal queue depth, policy drift agent
 * findings, SLA timer state, audit-readiness aggregator).
 *
 * Usage:
 *   tsx scripts/loops/command-center-pulse.ts          # one-shot write
 *   tsx scripts/loops/command-center-pulse.ts --watch  # loop forever
 *   tsx scripts/loops/command-center-pulse.ts --watch --interval 30
 */
import { writePulse } from '../../lib/agents/command-center/pulse-store'
import type { CommandCenterPulse } from '../../lib/agents/command-center/pulse-types'

function sampleMetrics(now: Date = new Date()): CommandCenterPulse {
  // Deterministic-with-jitter sample. Replace with real aggregators when
  // each upstream source has a stable contract:
  //   signals       — count of open FAERS signals not yet triaged
  //   policyDrifts  — count of policies w/ drift > threshold this window
  //   slaWindow     — minutes until earliest SLA deadline
  //   auditReadyPct — % of decisions w/ complete audit trail in last 24h
  const minute = Math.floor(now.getTime() / 60_000)
  return {
    ts: now.toISOString(),
    signals: 5 + (minute % 7),
    policyDrifts: 1 + (minute % 5),
    slaWindowMinutes: 8 + (minute % 20),
    auditReadyPct: 85 + (minute % 12),
  }
}

interface CliArgs {
  watch: boolean
  intervalSec: number
}

function parseArgs(argv: string[]): CliArgs {
  const args: CliArgs = { watch: false, intervalSec: 60 }
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--watch') args.watch = true
    else if (argv[i] === '--interval' && i + 1 < argv.length) {
      const n = Number(argv[++i])
      if (Number.isFinite(n) && n > 0) args.intervalSec = n
    }
  }
  return args
}

async function tick(): Promise<void> {
  const pulse = sampleMetrics()
  await writePulse(pulse)
  // eslint-disable-next-line no-console
  console.log(
    `[command-center-pulse] wrote ${pulse.ts} signals=${pulse.signals} drifts=${pulse.policyDrifts} sla=${pulse.slaWindowMinutes}m audit=${pulse.auditReadyPct}%`,
  )
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv)
  await tick()
  if (!args.watch) return

  // Long-lived watch loop. Use setInterval so we can be killed cleanly with SIGINT/SIGTERM.
  const handle = setInterval(() => {
    void tick().catch((err) => {
      // eslint-disable-next-line no-console
      console.error('[command-center-pulse] tick failed:', err)
    })
  }, args.intervalSec * 1000)

  const shutdown = (signal: string) => {
    // eslint-disable-next-line no-console
    console.log(`[command-center-pulse] received ${signal}, shutting down`)
    clearInterval(handle)
    process.exit(0)
  }
  process.on('SIGINT', () => shutdown('SIGINT'))
  process.on('SIGTERM', () => shutdown('SIGTERM'))
}

// Run when invoked directly. Exported pieces are testable without executing.
if (require.main === module) {
  void main().catch((err) => {
    // eslint-disable-next-line no-console
    console.error('[command-center-pulse] fatal:', err)
    process.exit(1)
  })
}

export { sampleMetrics, tick, parseArgs }
