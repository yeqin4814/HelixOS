/**
 * Curated demo scenarios for the Command Center launcher.
 *
 * The live governance orchestrator's `analyze` node needs a reasoning model
 * (`getLangChainModel("reasoning")`) wired to the Blackwell backend. When that
 * is unavailable (local dev, demos, sales environments) the orchestrator emits
 * an error event (null model) or the stream throws — so a launcher query
 * produces no meaningful output.
 *
 * These scenarios give recognized, high-frequency launcher intents an
 * impactful, evidence-shaped answer that mirrors what the live agent WOULD
 * surface. The orchestrator uses them only as a fallback — a real, meaningful
 * model response always wins. The scenario provides just the model-authored
 * `{ summary, actions }`; the deterministic view-model (`buildKPIFlow`,
 * `buildActionModules`) assembles the rest, so the rich result card renders in
 * full.
 */

/** The model-authored portion of a governance result (summary + actions). */
export type GovernanceDemoAssessment = {
  summary: string
  actions: string[]
}

type GovernanceDemoScenario = {
  id: string
  /** Returns true when this scenario should answer the given query. */
  matches: (normalizedQuery: string) => boolean
  assessment: GovernanceDemoAssessment
}

/**
 * "What are the top governance issues I should be aware of?" — the daily
 * governance-awareness intent. Returns a prioritized worklist framed for a
 * CDO's morning stand-up: what is drifting, what it exposes, and the order to
 * clear it in.
 */
const GOVERNANCE_TRIAGE: GovernanceDemoScenario = {
  id: "governance-triage",
  matches: (q) => {
    const priority =
      /\b(top|biggest|most important|focus|first|critical|urgent|key|main)\b/.test(q) ||
      /priorit/.test(q)
    const concern =
      /\b(issues?|problems?|risks?|concerns?|gaps?|violations?|breaches?|exceptions?|drift|aware)\b/.test(q)
    const temporal = /\b(today|now|right now|this morning|this week)\b/.test(q)
    const action = /\b(address|work on|tackle|do|handle|resolve|attend|aware|watch|know)\b/.test(q) || /priorit/.test(q)
    const governance = /\b(governance|policy|access|compliance|control|certif|approval)\b/.test(q)
    // "top governance issues" framing OR a "what should I be aware of today" framing.
    return (priority && concern) || (temporal && action && (concern || priority)) || (governance && (priority || /aware/.test(q)))
  },
  assessment: {
    summary:
      "Governance posture is holding at a Medium risk band, but three items are drifting toward breach today. None are breaching yet, but all carry severe HIPAA/GxP, contractual, and regulatory audit exposure if left past SLA.",
    actions: [
      "Critical — Contain the 4-study HIPAA/patient-privacy violation cluster: 4 ongoing RWD observational studies have cross-contaminated patient cohorts (conflicting Tokenization + Direct Identifier entitlements), creating re-identification risk in the RWD analytics environment before the upcoming quarterly HIPAA Expert Determination attestation. Exposure: HIPAA Privacy Rule breach, GxP non-compliance, and loss of commercial data-provider licenses. SLA 4h.",
      "High — Close the stalled Q2 RWD access-certification campaign: 137 of 412 RWD platform and dataset entitlements remain un-reviewed 9 days past due, and 23 of those data-access pipelines belong to departed principal investigators and CROs. Exposure: orphaned-access audit gap, unauthorized secondary use of restricted EHR data, and breach of data use agreements (DUAs). SLA 24h.",
      "High — Resolve RWD access-approval policy drift: exception velocity for ad-hoc RWD access requests is up 18% (12/day), pushing policy-fit down to 88%, and 2 proprietary oncology dataset approvals bypassed protocol-deviation evidence requirements this week. Exposure: protocol deviations, unvetted exploratory analysis on blinded datasets, and FDA/EMA data-integrity audit findings. SLA 48h.",
    ],
  },
}

const SCENARIOS: GovernanceDemoScenario[] = [GOVERNANCE_TRIAGE]

/**
 * Resolves a curated demo assessment for a recognized launcher query, or
 * `null` when no scenario matches (the orchestrator then keeps its normal
 * behavior). Matching is case-insensitive and whitespace-tolerant.
 */
export function resolveGovernanceDemoScenario(
  query: string
): GovernanceDemoAssessment | null {
  const normalized = query.trim().toLowerCase()
  if (!normalized) return null
  const scenario = SCENARIOS.find((s) => s.matches(normalized))
  return scenario ? scenario.assessment : null
}
