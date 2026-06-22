/**
 * Curated demo scenarios for the Data Council "Alliance" launcher family.
 *
 * The live partnership agent needs a reasoning model + sub-agents wired to the
 * backend. When that substrate is unavailable (local dev, demos, sales) the
 * agent is slow or degenerate. These scenarios give recognized, high-frequency
 * alliance intents an impactful, evidence-shaped answer that mirrors what the
 * live agent WOULD surface. The orchestrator uses them only as a fast-path;
 * non-matching queries take the full agent path.
 *
 * Verdict-boundary rule is preserved: a scenario provides only the numeric
 * `score` (when relevant); the orchestrator bands Optimal/Growing/At-Risk
 * deterministically via `bandPartnershipStatus`.
 */

/** A simulated alliance answer (pre-banding — score drives the verdict). */
export type AllianceDemoAssessment = {
  /** Classified intent label surfaced to the UI. */
  intent: string
  /** Optional partnership score (0–100); when present the UI shows a banded status. */
  score?: number
  response: string
}

type AllianceDemoScenario = {
  id: string
  matches: (normalizedQuery: string) => boolean
  assessment: AllianceDemoAssessment
}

/** "Score the X partnership / readiness" — the evaluation intent. */
const SCORE_PARTNERSHIP: AllianceDemoScenario = {
  id: "score-partnership",
  matches: (q) =>
    /\b(score|evaluat|assess|readiness|health|rate)\b/.test(q) &&
    /\b(partnership|vendor|alliance|provider|relationship)\b/.test(q),
  assessment: {
    intent: "score_partnership",
    score: 78,
    response:
      "Partnership readiness for the focal vendor lands at 78/100 (Growing). Product & Capability Readiness is strong (85) — SLAs are met and linkage capability is in place. Partnership Readiness trails at 72: co-investment appetite is unconfirmed and leadership sentiment is mixed. Recommended next step is a co-investment alignment conversation before the next renewal window; clearing that single gap moves the relationship into the Optimal band.",
  },
}

/** "Draft outreach / co-invest proposal" — the remediation/outreach intent. */
const DRAFT_OUTREACH: AllianceDemoScenario = {
  id: "draft-outreach",
  matches: (q) =>
    /\b(draft|write|generate|compose|send)\b/.test(q) &&
    /\b(outreach|email|proposal|message|co-?invest|letter)\b/.test(q),
  assessment: {
    intent: "outreach",
    response:
      "Drafted a collaborative-but-firm outreach addressing the top three capability gaps (longitudinal depth, linkage coverage, refresh cadence). The message proposes a joint alignment workshop ahead of the renewal window, frames the gaps as shared remediation goals, and requests two scheduling options. Ready to review and send from the Partnership Advisory panel.",
  },
}

/** "Scan leadership sentiment" — the sentiment intent. */
const SENTIMENT_SCAN: AllianceDemoScenario = {
  id: "sentiment-scan",
  matches: (q) =>
    /\b(sentiment|leadership support|internal alignment|perception)\b/.test(q) ||
    (/\bscan\b/.test(q) && /\b(sentiment|leadership|alignment)\b/.test(q)),
  assessment: {
    intent: "sentiment_scan",
    response:
      "Leadership sentiment scan across recent strategic docs and meeting notes reads Positive-leaning (72/100). Strong alignment signals reference the vendor's strategic value in Q3 planning and Oncology objectives; the principal concern is integration timeline risk. Net: internal support is sufficient to pursue deeper co-investment, provided the integration plan is de-risked first.",
  },
}

const SCENARIOS: AllianceDemoScenario[] = [
  SCORE_PARTNERSHIP,
  DRAFT_OUTREACH,
  SENTIMENT_SCAN,
]

/**
 * Resolves a curated demo assessment for a recognized launcher query, or
 * `null` when no scenario matches. Case-insensitive and whitespace-tolerant.
 */
export function resolveAllianceDemoScenario(
  query: string
): AllianceDemoAssessment | null {
  const normalized = query.trim().toLowerCase()
  if (!normalized) return null
  const scenario = SCENARIOS.find((s) => s.matches(normalized))
  return scenario ? scenario.assessment : null
}
