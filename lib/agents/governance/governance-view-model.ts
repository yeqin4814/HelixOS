/**
 * Governance view-model assembly.
 *
 * Pure functions that turn raw orchestrator output (parsed model JSON, KPI
 * intent, tool-call outcomes) into the presentation shapes the UI consumes.
 * No HTTP, no model calls, no side effects — kept separate from
 * `governance-orchestrator.ts` so the orchestrator only owns the orchestration
 * graph and the view-model only owns presentation strings (SRP).
 *
 * Adding a new KPI intent or capability path is a table edit here (OCP).
 */

export type KPIIntent = "query" | "forecast" | "alert" | "unknown"

export type KPICheck = {
  name: string
  status: "ok" | "watch" | "alert"
  value: string
  trend: string
}

export type KPIFlow = {
  intent: string
  capabilityPath: string[]
  checks: KPICheck[]
}

export type ActionModule = {
  id: string
  title: string
  summary: string
  owner: string
  runQuery: string
}

const DEFAULT_CAPABILITY_PATH = [
  "The Calculator: metric aggregation",
  "The Forecaster: trend analysis",
  "The Alerter: threshold monitoring",
]

const QUALITY_DRIFT_CHECKS: KPICheck[] = [
  { name: "Data Quality Drift", status: "alert", value: "+3.4%", trend: "7d" },
  { name: "Policy Fit Score", status: "watch", value: "88", trend: "-2 pts" },
  { name: "Exception Velocity", status: "watch", value: "12/day", trend: "+18%" },
]

const STABLE_GOVERNANCE_CHECKS: KPICheck[] = [
  { name: "Governance Quality", status: "ok", value: "94.5", trend: "+2.6%" },
  { name: "Policy Drift Risk", status: "watch", value: "Medium", trend: "stable" },
  { name: "Threshold Breaches", status: "ok", value: "0", trend: "24h" },
]

const ACTION_OWNERS = ["KPI Agent", "Policy Agent", "Access Agent"] as const

export function inferKPIIntent(query: string): KPIIntent {
  const normalized = query.toLowerCase()
  if (/(alert|breach|violation|incident)/.test(normalized)) return "alert"
  if (/(forecast|predict|outlook|trend)/.test(normalized)) return "forecast"
  if (/(drift|quality|kpi|metric|score|policy)/.test(normalized)) return "query"
  return "unknown"
}

export function buildKPIFlow(query: string, kpiIntent: string): KPIFlow {
  const qualityDriftFocused = /(drift|data quality|quality drift)/i.test(query)
  return {
    intent: kpiIntent,
    capabilityPath: DEFAULT_CAPABILITY_PATH,
    checks: qualityDriftFocused ? QUALITY_DRIFT_CHECKS : STABLE_GOVERNANCE_CHECKS,
  }
}

export function buildActionModules(actions: string[], query: string): ActionModule[] {
  return actions.slice(0, ACTION_OWNERS.length).map((action, idx) => {
    const owner = ACTION_OWNERS[idx] ?? "Governance Agent"
    return {
      id: `module-${idx + 1}`,
      title: action,
      summary: `Structured ${owner.toLowerCase()} run with evidence and measurable checks.`,
      owner,
      runQuery: `${action}. Context: ${query}`,
    }
  })
}

/**
 * Backend-authoritative progress steps. Keep step indexes stable — the SSE
 * `phase` events carry `step` so the UI can render the active step without
 * duplicating the label list. Add new steps only in tandem with a phase emit.
 */
export const GOVERNANCE_PROGRESS_LABELS = [
  "Understanding request",
  "Routing into KPI capability graph",
  "Executing drift and threshold checks",
  "Drafting recommendation",
  "Grading recommendation",
] as const

export type GovernancePhase = "intake" | "analyzing" | "synthesizing" | "judging" | "complete"

export function phaseLabel(phase: GovernancePhase): string {
  switch (phase) {
    case "intake":
      return GOVERNANCE_PROGRESS_LABELS[0]
    case "analyzing":
      return GOVERNANCE_PROGRESS_LABELS[1]
    case "synthesizing":
      return GOVERNANCE_PROGRESS_LABELS[2]
    case "judging":
      return GOVERNANCE_PROGRESS_LABELS[4]
    case "complete":
      return GOVERNANCE_PROGRESS_LABELS[3]
  }
}

export function phaseStep(phase: GovernancePhase): number {
  switch (phase) {
    case "intake":
      return 0
    case "analyzing":
      return 1
    case "synthesizing":
      return 2
    case "judging":
      return 3
    case "complete":
      return 4
  }
}
