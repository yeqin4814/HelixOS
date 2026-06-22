/**
 * Unmet Need Index (UNI) — Dynamic Data Gap Prioritization engine (Data Council C4, §9.1).
 *
 * The TA Alignment agent's deterministic core: it scores every unmet data need
 * by intersecting DEMAND (requests × pipeline priority) with SUPPLY (availability
 * of high fit-for-purpose internal assets), producing a ranked worklist instead
 * of a flat dataset list.
 *
 * Verdict-boundary rule (loop-engineering P10): `/quality` (the maker) produces
 * the raw FFP percentage; this module (the checker) applies the deterministic
 * 60% usability threshold and the UNI formula. The threshold and tier weights
 * are named constants — never magic numbers, never inferred from model prose.
 * Pure: no DB, no LLM, no React. Fully unit-testable.
 */

/** The load-bearing invariant: FFP below this is treated as 0 availability. */
export const FFP_USABILITY_THRESHOLD = 0.6

/** Tier-1 flagship weight; also the normalizer that keeps UNI in [0, 1]. */
export const MAX_STRATEGIC_WEIGHT = 3.0

/** Enterprise portfolio tier of an asset/brand. */
export type PortfolioTier = "T1" | "T2" | "T3"

/** Strategic weight per tier (T1 flagship = 3.0 … T3 early pipeline = 1.0). */
const TIER_WEIGHT: Record<PortfolioTier, number> = {
  T1: 3.0,
  T2: 2.0,
  T3: 1.0,
}

export function strategicWeightForTier(tier: PortfolioTier): number {
  return TIER_WEIGHT[tier]
}

/**
 * The Threshold Rule: if an internal dataset scores below 60% FFP for a use
 * case, its availability collapses to 0 (immediately spiking the UNI). At or
 * above the threshold it passes through unchanged. Inclusive at 0.60.
 */
export function applyFfpThreshold(
  ffpRaw: number,
  threshold: number = FFP_USABILITY_THRESHOLD
): number {
  return ffpRaw < threshold ? 0 : ffpRaw
}

export interface UnmetNeedInput {
  /** Demand Score, 0–1 (volume + urgency + cross-functional frequency, 90-day window). */
  demandScore: number
  /** Enterprise portfolio tier → strategic weight. */
  tier: PortfolioTier
  /** Raw FFP percentage (0–1) from `/quality`, BEFORE the threshold gate. */
  ffpRaw: number
}

/**
 * UNI = Demand × StrategicWeight × (1 − FFP Availability), with the strategic
 * weight normalized by `MAX_STRATEGIC_WEIGHT` so the score stays in [0, 1]
 * (demand and (1 − availability) are already [0, 1]). A higher UNI = a more
 * critical gap requiring immediate procurement or generation.
 *
 * Availability is the THRESHOLD-GATED FFP: a sub-60% asset contributes 0, so a
 * high-demand flagship gap with a failing asset scores near 1.
 */
export function computeUnmetNeedIndex(input: UnmetNeedInput): number {
  const availability = applyFfpThreshold(input.ffpRaw)
  const weightFactor = strategicWeightForTier(input.tier) / MAX_STRATEGIC_WEIGHT
  const uni = input.demandScore * weightFactor * (1 - availability)
  // Clamp defensively: callers are expected to pass 0–1 inputs, but a stray
  // out-of-range FFP must never produce a negative or >1 ranking score.
  return Math.max(0, Math.min(1, uni))
}

export type UnmetNeedBand =
  | "CRITICAL GAP"
  | "TEMPORAL GAP"
  | "OPTIMIZE"
  | "WATCHLIST"

/** Demand at or below this is "low demand" — failing assets land on the watchlist. */
export const WATCHLIST_DEMAND_MAX = 0.2

/**
 * FFP in [NEAR_MISS, THRESHOLD) means the data exists but is stale/slow (a
 * temporal gap, fixable via a faster refresh); below NEAR_MISS is a structural
 * void (a critical gap).
 */
export const FFP_NEAR_MISS = 0.5

export interface BandInput {
  demandScore: number
  /** Raw FFP (0–1) — distinguishes a near-miss (temporal) from a void (critical). */
  ffpRaw: number
}

/**
 * Deterministic action band — the same maker/checker split as
 * `bandPartnershipStatus`. The model gathers the inputs; the band is decided
 * here, in code. Note the band depends only on demand + the threshold-gated FFP,
 * NOT on the UNI score itself:
 * - passes the 60% threshold        → OPTIMIZE  (strong internal asset; deploy internal access)
 * - fails, low demand               → WATCHLIST (data void but not worth sourcing yet)
 * - fails, real demand, near-miss   → TEMPORAL GAP (data exists, refresh too slow)
 * - fails, real demand, structural  → CRITICAL GAP (true void; prioritize external sourcing)
 */
export function bandUnmetNeed(input: BandInput): UnmetNeedBand {
  if (input.ffpRaw >= FFP_USABILITY_THRESHOLD) return "OPTIMIZE"
  if (input.demandScore <= WATCHLIST_DEMAND_MAX) return "WATCHLIST"
  if (input.ffpRaw >= FFP_NEAR_MISS) return "TEMPORAL GAP"
  return "CRITICAL GAP"
}
