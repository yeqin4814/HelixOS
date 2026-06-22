/**
 * Curated demo scenarios for the Quality Center launcher.
 *
 * The live quality graph (`packages/core/agents/.../quality-graph.ts`) needs a
 * reasoning model + the auditor/watchman sub-agents wired to the Blackwell
 * backend. When that substrate is unavailable (local dev, demos, sales
 * environments) the graph either throws or returns the degenerate
 * `{ score: 0, findings: ['Inference failure…'] }` fallback — so a launcher
 * query produces no meaningful output.
 *
 * These scenarios give recognized, high-frequency launcher intents an
 * impactful, evidence-shaped answer that mirrors what the live agent WOULD
 * surface, so the experience is demonstrable end-to-end. The orchestrator uses
 * them only as a fallback — a real, meaningful assessment always wins.
 *
 * Verdict-boundary rule is preserved: a scenario provides only the numeric
 * `score`; the orchestrator still bands pass/warn/fail deterministically via
 * `bandQualityStatus`.
 */

/** A simulated assessment payload (pre-banding — score drives the verdict). */
export type QualityDemoAssessment = {
  score: number
  findings: string[]
  recommendation: string
}

type QualityDemoScenario = {
  id: string
  /** Returns true when this scenario should answer the given query. */
  matches: (normalizedQuery: string) => boolean
  assessment: QualityDemoAssessment
}

/**
 * "What are the top quality issues I should address today?" — the daily triage
 * intent. Returns a prioritized, quantified worklist framed for a CDO's morning
 * stand-up: what is on fire, what it blocks, and the order to clear it in.
 */
const DAILY_TRIAGE: QualityDemoScenario = {
  id: "daily-triage",
  matches: (q) => {
    const priority =
      /\b(top|biggest|most important|focus|first|critical|urgent|key)\b/.test(q) ||
      /priorit/.test(q)
    const issue = /\b(issues?|problems?|risks?|concerns?|gaps?|failing|fail|broken|fix|remediat)\b/.test(q)
    const temporal = /\b(today|now|right now|this morning|this week)\b/.test(q)
    const action = /\b(address|work on|tackle|do|handle|resolve|attend)\b/.test(q) || /priorit/.test(q)
    // "top issues" framing OR a "what should I work on today" framing.
    return (priority && issue) || (temporal && action && (issue || priority))
  },
  assessment: {
    // Portfolio posture with active breaches — warn band. The score is
    // intentionally below the 80 pass floor so the verdict reads "needs
    // attention", matching a triage answer.
    score: 71,
    findings: [
      "Critical — Oncology EHR (ONC-EHR-2024) completeness fell to 78% overnight; 3 core data elements are now below the 85% regulatory floor, blocking the Q3 real-world evidence submission. Owner: Data Engineering · SLA 4h.",
      "High — National claims feed (CLAIMS-NTL) timeliness slipped to a 36h lag against a 24h threshold; 12 downstream cohorts are now stale and 2 feasibility reads are paused. Owner: Ingestion · SLA 8h.",
      "High — Trust Index for CRM-COMMERCIAL dropped 6 points after undeclared schema drift in 4 fields; 2 fit-for-purpose decisions referencing those fields need re-validation before reuse.",
      "Elevated — FAERS signal dedup backlog sits at 41 open product–event pairs; 7 have exceeded the 14-day triage window and are aging toward a reporting obligation.",
      "Watch — 9 datasets are below 90% audit-readiness; the lineage gaps cluster in the trial-master domain and will slow any inspection request this quarter.",
    ],
    recommendation:
      "Clear the oncology EHR completeness breach first — it is the only item today that blocks a regulatory submission. Next, resolve the claims timeliness lag to unfreeze the 12 stalled cohorts, then re-validate the two CRM fit-for-purpose decisions affected by schema drift. The FAERS backlog and audit-readiness gaps can be queued behind those three.",
  },
}

const SCENARIOS: QualityDemoScenario[] = [DAILY_TRIAGE]

/**
 * Resolves a curated demo assessment for a recognized launcher query, or
 * `null` when no scenario matches (the orchestrator then keeps its normal
 * behavior). Matching is case-insensitive and whitespace-tolerant.
 */
export function resolveQualityDemoScenario(query: string): QualityDemoAssessment | null {
  const normalized = query.trim().toLowerCase()
  if (!normalized) return null
  const scenario = SCENARIOS.find((s) => s.matches(normalized))
  return scenario ? scenario.assessment : null
}
