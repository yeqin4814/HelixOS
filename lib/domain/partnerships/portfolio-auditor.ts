/**
 * Portfolio Auditor — duplicate-spend interception engine (Data Council C2).
 *
 * The "Thrift" agent: when a researcher requests a new external dataset, the
 * auditor scans the enterprise license ledger for an existing internal asset
 * that already covers the need and is shareable. If one exists, the request is
 * INTERCEPTED (reuse instead of buy); otherwise it PROCEEDS.
 *
 * Verdict-boundary rule (loop-engineering P10): the agent/model may surface
 * candidates and narrate, but the intercept/proceed decision is made HERE,
 * deterministically, by crossing the reuse-overlap threshold AND the cross-use
 * rights gate. Never inferred from prose. Pure, no DB, no LLM — fully testable.
 *
 * Rights gate: only `cross-functional` licenses may be reused across teams. A
 * high-overlap `restricted`/`single-use` license is surfaced as a RIGHTS-BLOCKED
 * finding (actionable: renegotiate) but CANNOT trigger an interception.
 */

import {
  computeReuseOverlap,
  isReuseCandidate,
  type SchemaFingerprint,
} from "@/lib/domain/partnerships/schema-fingerprint"

export type CrossUseRights = "cross-functional" | "restricted" | "single-use"

/** A licensed internal asset, as held in the `license_agreements` ledger. */
export interface LicenseRecord {
  assetFqn: string
  vendorFqn: string
  fingerprint: SchemaFingerprint
  /** Asset utilization, 0–1. */
  utilization: number
  crossUseRights: CrossUseRights
  costCenter?: string
}

/** A pending request to acquire external data. */
export interface DataRequest {
  label: string
  fingerprint: SchemaFingerprint
  /** External purchase cost under consideration (the spend at risk). */
  estimatedCost: number
}

export type AuditDecision = "intercept" | "proceed"

export interface ReuseMatch {
  license: LicenseRecord
  /** Directional coverage of the request by this license, 0–1. */
  overlap: number
}

export interface PortfolioAuditResult {
  decision: AuditDecision
  /** The best shareable reuse candidate when intercepting; null otherwise. */
  match: ReuseMatch | null
  /** `estimatedCost` when intercepting, else 0. */
  estimatedSavings: number
  findings: string[]
}

const pct = (n: number) => `${Math.round(n * 100)}%`

/**
 * Audits a data request against the license ledger and returns a deterministic
 * intercept/proceed decision. Same inputs always yield the same result (pure).
 */
export function auditDataRequest(
  request: DataRequest,
  licenses: LicenseRecord[]
): PortfolioAuditResult {
  // Score every license once; classify into shareable reuse candidates vs
  // rights-blocked near-matches (high overlap but non-shareable rights).
  const scored = licenses.map((license) => ({
    license,
    overlap: computeReuseOverlap(request.fingerprint, license.fingerprint),
  }))

  const shareable = scored
    .filter(
      (s) =>
        s.license.crossUseRights === "cross-functional" &&
        isReuseCandidate(request.fingerprint, s.license.fingerprint)
    )
    .sort((a, b) => b.overlap - a.overlap)

  const rightsBlocked = scored.filter(
    (s) =>
      s.license.crossUseRights !== "cross-functional" &&
      isReuseCandidate(request.fingerprint, s.license.fingerprint)
  )

  const findings: string[] = []

  if (shareable.length > 0) {
    const best = shareable[0]
    findings.push(
      `Existing asset ${best.license.assetFqn} covers ${pct(best.overlap)} of "${request.label}" under cross-functional rights — reuse instead of purchasing.`
    )
    findings.push(
      `That license is currently ${pct(best.license.utilization)} utilized; reuse raises ROI on a paid-for asset.`
    )
    return {
      decision: "intercept",
      match: { license: best.license, overlap: best.overlap },
      estimatedSavings: request.estimatedCost,
      findings,
    }
  }

  // No shareable candidate → proceed. Surface actionable context.
  for (const blocked of rightsBlocked) {
    findings.push(
      `RIGHTS-BLOCKED — ${blocked.license.assetFqn} overlaps ${pct(blocked.overlap)} but its license is ${blocked.license.crossUseRights}; it cannot be shared. Proceed with purchase or renegotiate cross-functional rights.`
    )
  }

  if (rightsBlocked.length === 0) {
    findings.push(
      `No internal asset covers "${request.label}"; external procurement is justified.`
    )
  }

  return {
    decision: "proceed",
    match: null,
    estimatedSavings: 0,
    findings,
  }
}
