/**
 * Portfolio sub-agent registry (Data Council, OCP).
 *
 * Single source of truth for the portfolio family's sub-agents. Previously the
 * id, family, classifier patterns, LLM-router description, and router rule for
 * each sub-agent were scattered across `portfolio-demo-scenarios.ts`,
 * `intent-router.ts`, `tool-previews.tsx`, and `page.tsx` — adding a sub-agent
 * meant a coordinated edit across all of them. This registry centralizes the
 * pure metadata so a new sub-agent is mostly one descriptor here; only the
 * client preview component and the orchestrator stream method remain on their
 * respective sides (and both are exhaustiveness-checked against this id union).
 *
 * Pure data — no React, no orchestrator, no server deps — so the classifier
 * (demo-scenarios), the LLM router (intent-router, server), and the previews
 * (tool-previews, client) can all derive from it without crossing boundaries.
 */

/** Streaming sub-intent within the portfolio family; `unknown` = no match. */
export type PortfolioIntent = "audit" | "ffp" | "ta" | "strategy" | "unknown"

/** Launcher tool id for a portfolio surface. */
export type PortfolioToolId = "portfolio" | "ffp" | "coverage" | "roi" | "strategy" | "heatmap"

export interface PortfolioSubAgent {
  /** Launcher `?tool=` id. */
  toolId: PortfolioToolId
  /**
   * Streaming sub-intent the orchestrator dispatches to; `null` for a view-only
   * surface (rendered as a tool preview, never reached by a streamed query).
   */
  intent: Exclude<PortfolioIntent, "unknown"> | null
  /** Classifier patterns. Registry ORDER is the classification precedence. */
  patterns: RegExp[]
  /** Launcher tool title + subtitle. */
  title: string
  subtitle: string
  /** LLM intent-router tool description. */
  description: string
  /** LLM intent-router rule line ("If the user … pick \"<toolId>\""). */
  routerRule: string
}

/**
 * AUDIT signals — the "Thrift" duplicate-spend auditor. Deliberately
 * conservative: bare `overlap`/`utilization` are excluded (they appear in legit
 * alliance phrasing). Matches explicit reuse/duplicate-spend + data-acquisition.
 */
const AUDIT_PATTERNS: RegExp[] = [
  /\bduplicate spend\b/,
  /\bduplicate (data|dataset|license|purchase)\b/,
  /\breuse\b/,
  /\bredundant (data|dataset|license|purchase|spend)\b/,
  /\bdata portfolio\b/,
  /\blicense portfolio\b/,
  /\balready (own|have|licensed)\b/,
  /\bexisting (license|dataset|asset)\b.*\b(instead|before)\b/,
  /\boverlap(s|ping)?\b.*\b(spend|license|dataset|purchase|buy|procur)\b/,
  /\bbefore (this|a|the|we|i)\b.*\b(purchase|buy|procur|licens)\b/,
  /\b(buy|buying|purchas|licens|acquir|procur)\w*\b.*\b(data|dataset|claims|cohort|ehr|registry|feed)\b/,
  /\b(data|dataset|claims|cohort|registry)\b.*\b(buy|buying|purchas|licens|acquir|procur)\w*\b/,
]

/**
 * FFP signals — single-asset fit-for-purpose. Matches fit/quality framing +
 * explicit data-need phrasing; NOT bare therapeutic-area mentions.
 */
const FFP_PATTERNS: RegExp[] = [
  /\bfit[- ]for[- ]purpose\b/,
  /\bffp\b/,
  /\bfit assessment\b/,
  /\bgood enough\b/,
  /\bfit for (a |an |the )?(synthetic control arm|natural history|rwe safety|hcp segmentation|study|use case|purpose)\b/,
  /\bis our\b.*\bdata\b.*\b(fit|good|usable|ready|enough)\b/,
  /\b(need|want|find|get|source)\b.*\b(oncology|immunology|cardiovascular|cardio|rare[- ]?disease|onco|immuno)\b.*\bdata\b/,
  /\b(synthetic control arm|natural history|rwe safety|hcp segmentation)\b/,
]

/**
 * TA-coverage signals — portfolio-wide ranked unmet-need board. Distinct from
 * FFP (a single asset): a PORTFOLIO-level prioritization question.
 */
const TA_PATTERNS: RegExp[] = [
  /\bunmet[- ]need(s| index)?\b/,
  /\bdata gap(s)?\b/,
  /\bcoverage gap(s)?\b/,
  /\bgap board\b/,
  /\bta alignment\b/,
  /\bportfolio (gap|coverage|need|prioriti)\w*\b/,
  /\b(rank|prioriti[sz]e)\b.*\b(data|sourcing|gap|need|acquisition|spend)\b/,
  /\bwhere (should|do) we\b.*\b(source|invest|buy|acquire|prioriti)\w*\b/,
  /\bbiggest (data )?gap(s)?\b/,
]

/**
 * Data-strategy signals — the unified fusion board (demand x fitness x reuse x
 * ROI per need). Distinct from TA (a ranked gap LIST): the cockpit/board that
 * FUSES the four engines. Anchored to "strategy"/"cockpit"/"fuse" framing so it
 * does not collide with the TA gap patterns above (TA wins on precedence anyway).
 */
const STRATEGY_PATTERNS: RegExp[] = [
  /\bdata strategy\b/,
  /\bstrategy (board|cockpit|view|overview)\b/,
  /\b(unified|fused) (data|portfolio|strategy) (board|view|cockpit|overview)\b/,
  /\bportfolio (cockpit|overview|dashboard)\b/,
  /\bfuse(d|s)?\b.*\b(demand|fitness|reuse|roi|need)\b/,
]

/**
 * The registry. Array ORDER encodes classifier precedence:
 * audit > ffp > ta > strategy (> roi is view-only — no streaming intent, empty
 * patterns — reachable via the launcher card and the LLM router only).
 */
export const PORTFOLIO_SUB_AGENTS: readonly PortfolioSubAgent[] = [
  {
    toolId: "portfolio",
    intent: "audit",
    patterns: AUDIT_PATTERNS,
    title: "Portfolio Auditor",
    subtitle: "Intercept duplicate data spend",
    description:
      "Portfolio Auditor — intercepts duplicate data spend by finding an existing internal license that already covers a new data request.",
    routerRule:
      'If the user is questioning whether to buy/license a NEW external dataset, or wants to check for duplicate spend / reuse of an existing license, pick "portfolio".',
  },
  {
    toolId: "ffp",
    intent: "ffp",
    patterns: FFP_PATTERNS,
    title: "FFP Intake",
    subtitle: "Fit-for-purpose gap from /quality",
    description:
      "FFP Intake — clarifies a vague data need and surfaces the fit-for-purpose gap (delegating the score to /quality) for a therapeutic area + use case.",
    routerRule:
      'If the user is asking whether existing data is fit-for-purpose / good enough for a use case, or expresses a vague data need ("I need oncology data"), pick "ffp".',
  },
  {
    toolId: "coverage",
    intent: "ta",
    patterns: TA_PATTERNS,
    title: "TA Coverage",
    subtitle: "Ranked unmet-need board",
    description:
      "TA Coverage — the ranked Unmet Need Index board: prioritizes data gaps across the portfolio with threshold-failure, cross-brand, and foresight alerts.",
    routerRule:
      'If the user is asking where the biggest data gaps are, to rank unmet needs, or to prioritize data sourcing across the portfolio, pick "coverage".',
  },
  {
    toolId: "roi",
    intent: null, // view-only surface — no streaming branch
    patterns: [],
    title: "ROI Ledger",
    subtitle: "Value attribution per dataset",
    description:
      "ROI Ledger — attributes pipeline-progression and submission value to each licensed dataset and ranks spend by ROI multiple.",
    routerRule:
      'If the user is asking about the value, ROI, or payoff of data spend / a licensed dataset, pick "roi".',
  },
  {
    toolId: "strategy",
    intent: "strategy",
    patterns: STRATEGY_PATTERNS,
    title: "Data Needs",
    subtitle: "Fused demand · fitness · reuse · ROI",
    description:
      "Data Strategy Cockpit — the unified demand-first board that fuses every unmet need's UNI ranking, fit-for-purpose gap, duplicate-spend reuse candidate, and ROI attribution into one inspectable view.",
    routerRule:
      'If the user wants the unified portfolio view, the data strategy cockpit/board, or to see demand, fitness, reuse, and ROI fused together per need, pick "strategy".',
  },
  {
    toolId: "heatmap",
    intent: null, // view-only surface — no streaming branch
    patterns: [],
    title: "Data Needs Heatmap",
    subtitle: "TA × workflow demand coverage grid",
    description:
      "Data Needs Heatmap — a coverage heatmap showing demand intensity across every therapeutic area × pharma function cell, with prompt-to-cell shortcuts and pipeline foresight.",
    routerRule:
      'If the user wants to see a heatmap of data needs, coverage by therapeutic area and workflow function, or wants to navigate the demand grid, pick "heatmap".',
  },
] as const

/** All portfolio tool ids in registry order. */
export const PORTFOLIO_TOOL_IDS: readonly PortfolioToolId[] =
  PORTFOLIO_SUB_AGENTS.map((s) => s.toolId)

/**
 * Classifies a portfolio-family query into its sub-agent intent. Iterates the
 * registry in precedence order; the first sub-agent whose patterns match wins.
 * Pure.
 */
export function classifyPortfolioIntent(query: string): PortfolioIntent {
  const q = query.trim().toLowerCase()
  if (q.length === 0) return "unknown"
  for (const sub of PORTFOLIO_SUB_AGENTS) {
    if (sub.intent && sub.patterns.some((re) => re.test(q))) return sub.intent
  }
  return "unknown"
}

/** True when any portfolio sub-agent's patterns match (used for family routing). */
export function isPortfolioQuery(query: string): boolean {
  const q = query.trim().toLowerCase()
  if (q.length === 0) return false
  return PORTFOLIO_SUB_AGENTS.some((sub) => sub.patterns.some((re) => re.test(q)))
}
