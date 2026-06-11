/**
 * Curated demo scenarios for the Protocol Center launcher (Slice 1).
 *
 * The live protocol graph needs a reasoning model + evidence/regulatory
 * sub-agents wired to the Blackwell backend. When unavailable (local dev,
 * demos, sales) the graph is slow or degenerate. These scenarios give
 * recognized authoring intents an impactful, evidence-shaped result that
 * mirrors what the live agent WOULD produce. The orchestrator uses them as a
 * demo-first fast path; a real meaningful result otherwise wins.
 *
 * Verdict-boundary rule (carried from Quality): a scenario supplies only the
 * numeric `qualityScore`; lifecycle banding (S2) is deterministic downstream.
 */

export type ProtocolDemoResult = {
  draft: string
  picoSummary: string
  findings: string[]
  qualityScore: number
  iterations: number
  studyType: string
  methodology: string
}

type ProtocolDemoScenario = {
  id: string
  matches: (normalizedQuery: string) => boolean
  result: ProtocolDemoResult
}

const PHASE_III_RCT_ONCOLOGY: ProtocolDemoScenario = {
  id: "phase-iii-rct-oncology",
  matches: (q) => {
    const rct = /\b(rct|randomi[sz]ed|phase\s*(iii|3))\b/.test(q)
    const onc = /\b(oncolog|tumou?r|cancer|carcinoma|solid tumou?r)\b/.test(q)
    const protocol = /\bprotocol|study|trial\b/.test(q)
    return (rct && (onc || protocol)) || (onc && protocol)
  },
  result: {
    studyType: "interventional",
    methodology: "RCT",
    qualityScore: 86,
    iterations: 2,
    picoSummary:
      "P: adults with advanced solid tumors progressing on standard of care · I: investigational agent + SoC · C: SoC + placebo · O: progression-free survival (primary), overall survival + ORR (key secondary).",
    draft:
      "PROTOCOL SYNOPSIS — A Phase III, randomized, double-blind, placebo-controlled, multicenter trial evaluating [investigational agent] plus standard of care versus standard of care plus placebo in adults with advanced solid tumors. Primary endpoint: progression-free survival by blinded independent central review (RECIST v1.1). Key secondary endpoints: overall survival, objective response rate, duration of response, safety/tolerability (CTCAE v5.0). Randomization 1:1, stratified by ECOG status, prior lines of therapy, and region. Planned N=620 to detect a PFS hazard ratio of 0.70 at 90% power (two-sided α=0.05).",
    findings: [
      "Critical — Primary endpoint (PFS) lacks a pre-specified censoring rule for non-protocol anti-cancer therapy; add per FDA 2018 guidance before finalizing the SAP.",
      "High — Stratification factors omit PD-L1 expression despite an enrichment rationale in the background; reconcile with the eligibility criteria.",
      "Medium — Sample-size assumptions cite a 0.70 HR but the referenced prior trial reported 0.78; document the assumption source.",
    ],
  },
}

const RWE_COMPARATIVE_EFFECTIVENESS: ProtocolDemoScenario = {
  id: "rwe-comparative-effectiveness",
  matches: (q) => {
    const rwe = /\b(rwe|real[-\s]?world|observational|claims|ehr|registry)\b/.test(q)
    const comp = /\b(comparative|effectiveness|comparison|head[-\s]?to[-\s]?head|versus|vs\.?)\b/.test(q)
    const protocol = /\bprotocol|study|design\b/.test(q)
    return (rwe && comp) || (rwe && protocol)
  },
  result: {
    studyType: "observational",
    methodology: "Cohort",
    qualityScore: 79,
    iterations: 2,
    picoSummary:
      "P: adult patients initiating treatment A or B in routine care · I: treatment A · C: treatment B · O: 12-month composite of hospitalization-free survival, with active-comparator new-user design.",
    draft:
      "PROTOCOL SYNOPSIS — A retrospective, active-comparator, new-user cohort study using linked claims and EHR data to compare the real-world effectiveness of treatment A versus treatment B in adults initiating therapy. Design follows the target-trial emulation framework. Primary outcome: 12-month hospitalization-free survival. Confounding addressed via propensity-score overlap weighting on >40 baseline covariates; negative-control outcomes used for residual-confounding diagnostics. Sensitivity analyses include an as-treated estimand and a 90-day induction-period variation.",
    findings: [
      "High — No pre-specified handling of immortal-time bias at cohort entry; the new-user window needs an explicit grace period.",
      "High — Outcome misclassification risk in claims-only capture of the composite endpoint; add an EHR-confirmed sensitivity analysis.",
      "Medium — Propensity-score covariate list omits frailty proxies; consider a claims-based frailty index for the elderly stratum.",
    ],
  },
}

const SCENARIOS: ProtocolDemoScenario[] = [
  PHASE_III_RCT_ONCOLOGY,
  RWE_COMPARATIVE_EFFECTIVENESS,
]

export function resolveProtocolDemoScenario(query: string): ProtocolDemoResult | null {
  const normalized = query.trim().toLowerCase()
  if (!normalized) return null
  const scenario = SCENARIOS.find((s) => s.matches(normalized))
  return scenario ? scenario.result : null
}
