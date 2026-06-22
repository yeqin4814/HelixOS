/**
 * Coverage Board — a live, disposition-aware view over the TA Alignment report
 * (Data Council).
 *
 * The `?tool=coverage` triage surface and the `?tool=strategy` cockpit are two
 * views of the SAME demand spine and the SAME decision ledger: a coverage gap
 * and a strategy need share the `${ta}:${useCase}` key, so a disposition
 * recorded in either view shows in both. This read-model takes the deterministic
 * `analyzeTaCoverage` report, merges any recorded dispositions onto its gaps,
 * and carries the three operational feeds (threshold-failure, cross-brand,
 * foresight) forward verbatim. Pure: adds NO scoring, no DB, no React.
 */

import {
  analyzeTaCoverage,
  type CoverageGap,
  type CrossBrandBundle,
  type FfpResolver,
  type ForesightAlert,
  type ThresholdFailure,
} from "@/lib/domain/partnerships/ta-coverage"
import { strategyNeedKey } from "@/lib/domain/partnerships/data-strategy-bindings"
import type { StrategyDisposition } from "@/lib/domain/partnerships/strategy-disposition"

/** A coverage gap plus any disposition recorded against the same need key. */
export interface CoverageGapRow extends CoverageGap {
  decision: StrategyDisposition | null
}

/** Coverage KPIs derived purely by counting. */
export interface CoverageKpis {
  totalGaps: number
  criticalCount: number
  /** Gaps that fail the FFP usability bar (availability forced to 0). */
  thresholdFailureCount: number
  /** Gaps carrying a recorded disposition. */
  decidedCount: number
}

export interface CoverageBoard {
  kpis: CoverageKpis
  gaps: CoverageGapRow[]
  thresholdFailures: ThresholdFailure[]
  crossBrand: CrossBrandBundle[]
  foresight: ForesightAlert[]
}

export interface BuildCoverageBoardOptions {
  now?: Date
  ffpResolver?: FfpResolver
  /** Recorded dispositions keyed by `${ta}:${useCase}`; merged onto each gap. */
  dispositions?: Record<string, StrategyDisposition>
}

function computeKpis(
  gaps: CoverageGapRow[],
  thresholdFailures: ThresholdFailure[]
): CoverageKpis {
  return {
    totalGaps: gaps.length,
    criticalCount: gaps.filter((g) => g.band === "CRITICAL GAP").length,
    thresholdFailureCount: thresholdFailures.length,
    decidedCount: gaps.filter((g) => g.decision !== null).length,
  }
}

/**
 * Builds the disposition-merged coverage board. Gaps keep their engine ranking
 * (UNI desc); each is bound to its disposition by need key. The feeds pass
 * through unchanged. Pure — same inputs always yield the same board.
 */
export function buildCoverageBoard(opts: BuildCoverageBoardOptions = {}): CoverageBoard {
  const report = analyzeTaCoverage({ now: opts.now, ffpResolver: opts.ffpResolver })
  const gaps: CoverageGapRow[] = report.gaps.map((gap) => ({
    ...gap,
    decision: opts.dispositions?.[strategyNeedKey(gap.ta, gap.useCase)] ?? null,
  }))
  return {
    kpis: computeKpis(gaps, report.thresholdFailures),
    gaps,
    thresholdFailures: report.thresholdFailures,
    crossBrand: report.crossBrand,
    foresight: report.foresight,
  }
}
