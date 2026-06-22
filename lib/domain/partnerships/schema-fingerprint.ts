/**
 * Portfolio Ledger — Schema Fingerprint & Reuse-Overlap Domain Service (C1).
 *
 * The Portfolio Auditor ("Thrift" agent) eliminates duplicate data spend by
 * detecting when a newly requested dataset substantially overlaps an existing,
 * under-utilized internal asset. This module is the deterministic engine behind
 * that detection — pure, no DB, no LLM, fully unit-testable.
 *
 * Verdict-boundary rule (loop-engineering P10): an agent may *propose* candidate
 * matches semantically, but the reuse flag is decided HERE, deterministically,
 * by `computeReuseOverlap` crossing `REUSE_OVERLAP_THRESHOLD` — never inferred
 * from model prose. Mirrors `bandPartnershipStatus`.
 *
 * Overlap is DIRECTIONAL — "how well does the candidate asset cover the
 * requested need?" — because the thrift use case is coverage, not equivalence
 * (a broad European claims license can cover a narrow CV+CKD request even
 * though the two datasets are not identical).
 */

/**
 * A compact, comparable summary of a dataset's analytic shape. Stored as JSON
 * on `license_agreements.schema_fingerprint` (C1b migration); the keys here are
 * the contract for that column.
 */
export interface SchemaFingerprint {
  /** Distinct patient/member cohort size. */
  patientCount: number
  /** Longitudinal follow-up depth in months (e.g. 60 = 5-year EHR history). */
  longitudinalDepthMonths: number
  /** Condition coverage as a set of codes (ICD-11 / SNOMED), normalized upper-case. */
  conditionCodes: string[]
  /** Data modalities present (e.g. 'genomic', 'ehr', 'claims', 'imaging'). */
  modalities: string[]
}

/** Candidate covers ≥ this fraction of the requested need → flagged as reuse. */
export const REUSE_OVERLAP_THRESHOLD = 0.8

/**
 * Component weights for the blended reuse-overlap score. Named constants (not
 * magic numbers); condition + modality coverage dominate because they decide
 * whether the *kind* of data matches, while scale/depth are secondary "is it
 * big/deep enough" checks. Weights sum to 1.0.
 */
export const OVERLAP_WEIGHTS = {
  condition: 0.4,
  modality: 0.3,
  scale: 0.15,
  depth: 0.15,
} as const

/** Normalizes a code/modality set: trims, upper-cases, dedupes, drops empties. */
function normalizeSet(values: readonly string[]): Set<string> {
  const out = new Set<string>()
  for (const v of values) {
    const t = v.trim().toUpperCase()
    if (t) out.add(t)
  }
  return out
}

/**
 * Directional coverage of a requested set by a candidate set:
 * |request ∩ candidate| / |request|. An empty request is vacuously fully
 * covered (1) — the request imposes no constraint on that dimension.
 */
function setCoverage(request: Set<string>, candidate: Set<string>): number {
  if (request.size === 0) return 1
  let hit = 0
  for (const code of request) if (candidate.has(code)) hit++
  return hit / request.size
}

/**
 * Directional magnitude coverage: how much of the requested magnitude the
 * candidate supplies, capped at 1 (excess does not add credit). A non-positive
 * request magnitude imposes no constraint (returns 1). A non-positive candidate
 * magnitude against a positive request supplies nothing (returns 0).
 */
function magnitudeCoverage(requestValue: number, candidateValue: number): number {
  if (requestValue <= 0) return 1
  if (candidateValue <= 0) return 0
  return Math.min(candidateValue / requestValue, 1)
}

/**
 * Computes how well a candidate asset covers a requested data need, as a
 * deterministic blended score in [0, 1]. Same inputs always yield the same
 * score (pure). Higher = the candidate more fully satisfies the request.
 */
export function computeReuseOverlap(
  request: SchemaFingerprint,
  candidate: SchemaFingerprint
): number {
  const conditionCoverage = setCoverage(
    normalizeSet(request.conditionCodes),
    normalizeSet(candidate.conditionCodes)
  )
  const modalityCoverage = setCoverage(
    normalizeSet(request.modalities),
    normalizeSet(candidate.modalities)
  )
  const scaleCoverage = magnitudeCoverage(request.patientCount, candidate.patientCount)
  const depthCoverage = magnitudeCoverage(
    request.longitudinalDepthMonths,
    candidate.longitudinalDepthMonths
  )

  return (
    OVERLAP_WEIGHTS.condition * conditionCoverage +
    OVERLAP_WEIGHTS.modality * modalityCoverage +
    OVERLAP_WEIGHTS.scale * scaleCoverage +
    OVERLAP_WEIGHTS.depth * depthCoverage
  )
}

/**
 * Deterministic reuse verdict: true when the candidate covers at least
 * `REUSE_OVERLAP_THRESHOLD` of the request. This is the checker — the only
 * place the reuse flag is decided.
 */
export function isReuseCandidate(
  request: SchemaFingerprint,
  candidate: SchemaFingerprint
): boolean {
  return computeReuseOverlap(request, candidate) >= REUSE_OVERLAP_THRESHOLD
}
