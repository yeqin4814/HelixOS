/**
 * Lightweight local intent classifier.
 *
 * Runs synchronously — no network call, no LLM. Used to show an immediate
 * preliminary suggestion chip while the debounced LLM request is in flight.
 * The LLM result replaces this hint when it arrives.
 *
 * Each classifier maps keyword patterns to a toolId + confidence pair.
 * The first match wins. All comparisons are lowercase.
 */

export interface LocalHint {
    tool: string
    confidence: number
    rationale: string
}

interface Rule {
    /** Every word in this array must appear in the lowercased query. */
    keywords: string[]
    tool: string
    confidence: number
    rationale: string
}

function matchRules(query: string, rules: Rule[]): LocalHint | null {
    const lower = query.toLowerCase()
    for (const rule of rules) {
        if (rule.keywords.every((kw) => lower.includes(kw))) {
            return { tool: rule.tool, confidence: rule.confidence, rationale: rule.rationale }
        }
    }
    return null
}

// ─── Command Center ────────────────────────────────────────────────────────────

const COMMAND_CENTER_RULES: Rule[] = [
    { keywords: ["issue"], tool: "issues", confidence: 0.8, rationale: "Issue triage keyword" },
    { keywords: ["exception"], tool: "issues", confidence: 0.8, rationale: "Exception queue keyword" },
    { keywords: ["mission control"], tool: "mission-control", confidence: 0.9, rationale: "Mission Control keyword" },
    { keywords: ["orchestrat"], tool: "governance", confidence: 0.8, rationale: "Orchestration keyword" },
    { keywords: ["request"], tool: "requests", confidence: 0.75, rationale: "Request queue keyword" },
    { keywords: ["approval"], tool: "requests", confidence: 0.8, rationale: "Approval keyword" },
    { keywords: ["scorecard"], tool: "scorecard", confidence: 0.85, rationale: "Scorecard keyword" },
    { keywords: ["roi"], tool: "scorecard", confidence: 0.8, rationale: "ROI keyword" },
    { keywords: ["value realization"], tool: "scorecard", confidence: 0.85, rationale: "Value realization keyword" },
    { keywords: ["kpi"], tool: "overview", confidence: 0.8, rationale: "KPI keyword" },
    { keywords: ["posture"], tool: "overview", confidence: 0.8, rationale: "Posture keyword" },
    { keywords: ["overview"], tool: "overview", confidence: 0.75, rationale: "Overview keyword" },
    { keywords: ["governance"], tool: "governance", confidence: 0.75, rationale: "Governance keyword" },
    { keywords: ["policy"], tool: "governance", confidence: 0.75, rationale: "Policy keyword" },
    { keywords: ["risk"], tool: "overview", confidence: 0.7, rationale: "Risk keyword" },
]

export function classifyCommandCenterIntent(query: string): LocalHint | null {
    const match = matchRules(query, COMMAND_CENTER_RULES)
    if (match) return match
    if (query.trim().length === 0) return null
    return {
        tool: "governance",
        confidence: 0.65,
        rationale: "General query fallback",
    }
}

// ─── Quality ───────────────────────────────────────────────────────────────────

const QUALITY_RULES: Rule[] = [
    { keywords: ["fit", "purpose"], tool: "fit-assessment", confidence: 0.85, rationale: "Fit-for-purpose keyword" },
    { keywords: ["fit for"], tool: "fit-assessment", confidence: 0.85, rationale: "Fit-for keyword" },
    { keywords: ["fit library"], tool: "fit-library", confidence: 0.85, rationale: "Fit library keyword" },
    { keywords: ["prior fit"], tool: "fit-library", confidence: 0.85, rationale: "Prior fit keyword" },
    { keywords: ["lineage"], tool: "lineage", confidence: 0.85, rationale: "Lineage keyword" },
    { keywords: ["provenance"], tool: "lineage", confidence: 0.8, rationale: "Provenance keyword" },
    { keywords: ["audit trail"], tool: "lineage", confidence: 0.8, rationale: "Audit trail keyword" },
    { keywords: ["monitor"], tool: "monitoring", confidence: 0.8, rationale: "Monitoring keyword" },
    { keywords: ["threshold"], tool: "monitoring", confidence: 0.75, rationale: "Threshold keyword" },
    { keywords: ["remediat"], tool: "management", confidence: 0.8, rationale: "Remediation keyword" },
    { keywords: ["scorecard"], tool: "overview", confidence: 0.8, rationale: "Scorecard keyword" },
    { keywords: ["trust index"], tool: "overview", confidence: 0.8, rationale: "Trust index keyword" },
    { keywords: ["measure"], tool: "agent", confidence: 0.75, rationale: "Measure keyword" },
    { keywords: ["assess"], tool: "agent", confidence: 0.75, rationale: "Assess keyword" },
    { keywords: ["quality"], tool: "agent", confidence: 0.7, rationale: "Quality keyword" },
    { keywords: ["check"], tool: "agent", confidence: 0.65, rationale: "Check keyword" },
]

export function classifyQualityIntent(query: string): LocalHint | null {
    const match = matchRules(query, QUALITY_RULES)
    if (match) return match
    if (query.trim().length === 0) return null
    return {
        tool: "agent",
        confidence: 0.65,
        rationale: "General quality fallback",
    }
}

// ─── Data Council / Alliance ───────────────────────────────────────────────────

const DATA_COUNCIL_RULES: Rule[] = [
    { keywords: ["leaderboard"], tool: "board", confidence: 0.85, rationale: "Leaderboard keyword" },
    { keywords: ["board"], tool: "board", confidence: 0.75, rationale: "Board keyword" },
    { keywords: ["funnel"], tool: "funnel", confidence: 0.85, rationale: "Pipeline funnel keyword" },
    { keywords: ["pipeline"], tool: "funnel", confidence: 0.8, rationale: "Pipeline keyword" },
    { keywords: ["roi"], tool: "value", confidence: 0.85, rationale: "ROI keyword" },
    { keywords: ["value metric"], tool: "value", confidence: 0.8, rationale: "Value metrics keyword" },
    { keywords: ["advisory"], tool: "advisory", confidence: 0.85, rationale: "Advisory keyword" },
    { keywords: ["readiness"], tool: "advisory", confidence: 0.8, rationale: "Readiness keyword" },
    { keywords: ["radar"], tool: "advisory", confidence: 0.8, rationale: "Radar keyword" },
    { keywords: ["coverage"], tool: "coverage", confidence: 0.8, rationale: "TA coverage keyword" },
    { keywords: ["therapeutic"], tool: "coverage", confidence: 0.8, rationale: "Therapeutic keyword" },
    { keywords: ["ffp"], tool: "ffp", confidence: 0.85, rationale: "FFP keyword" },
    { keywords: ["score"], tool: "agent", confidence: 0.75, rationale: "Partnership scoring keyword" },
    { keywords: ["partnership"], tool: "agent", confidence: 0.75, rationale: "Partnership keyword" },
    { keywords: ["vendor"], tool: "board", confidence: 0.7, rationale: "Vendor keyword" },
    { keywords: ["outreach"], tool: "agent", confidence: 0.8, rationale: "Outreach drafting keyword" },
    { keywords: ["draft"], tool: "agent", confidence: 0.75, rationale: "Drafting keyword" },
    { keywords: ["sentiment"], tool: "agent", confidence: 0.8, rationale: "Sentiment keyword" },
    { keywords: ["leadership"], tool: "agent", confidence: 0.75, rationale: "Leadership keyword" },
]

export function classifyDataCouncilIntent(query: string): LocalHint | null {
    const match = matchRules(query, DATA_COUNCIL_RULES)
    if (match) return match
    if (query.trim().length === 0) return null
    return {
        tool: "agent",
        confidence: 0.65,
        rationale: "General partnership fallback",
    }
}

// ─── Protocol Engine ──────────────────────────────────────────────────────────

const PROTOCOL_ENGINE_RULES: Rule[] = [
    { keywords: ["approve"], tool: "editor", confidence: 0.88, rationale: "Approval action keyword" },
    { keywords: ["approval"], tool: "editor", confidence: 0.88, rationale: "Approval workflow keyword" },
    { keywords: ["sign-off"], tool: "editor", confidence: 0.86, rationale: "Sign-off keyword" },
    { keywords: ["signoff"], tool: "editor", confidence: 0.86, rationale: "Signoff keyword" },
    { keywords: ["blocked"], tool: "editor", confidence: 0.84, rationale: "Blocked gate keyword" },
    { keywords: ["gate"], tool: "editor", confidence: 0.82, rationale: "HITL gate keyword" },
    { keywords: ["queue"], tool: "mission", confidence: 0.84, rationale: "Approval queue keyword" },
    { keywords: ["pending"], tool: "mission", confidence: 0.82, rationale: "Pending backlog keyword" },
    { keywords: ["sla"], tool: "mission", confidence: 0.82, rationale: "SLA monitoring keyword" },
    { keywords: ["backlog"], tool: "mission", confidence: 0.82, rationale: "Backlog keyword" },
    { keywords: ["risk"], tool: "mission", confidence: 0.8, rationale: "Risk prioritization keyword" },
    { keywords: ["previous", "decision"], tool: "version-control", confidence: 0.85, rationale: "Decision history keyword" },
    { keywords: ["compare", "decision"], tool: "version-control", confidence: 0.85, rationale: "Decision comparison keyword" },
    { keywords: ["fleet"], tool: "fleet", confidence: 0.85, rationale: "Program fleet keyword" },
    { keywords: ["program"], tool: "fleet", confidence: 0.8, rationale: "Program portfolio keyword" },
    { keywords: ["mission"], tool: "mission", confidence: 0.85, rationale: "Mission control keyword" },
    { keywords: ["kpi"], tool: "mission", confidence: 0.8, rationale: "KPI tracking keyword" },
    { keywords: ["author"], tool: "editor", confidence: 0.85, rationale: "Authoring keyword" },
    { keywords: ["edit"], tool: "editor", confidence: 0.8, rationale: "Editing keyword" },
    { keywords: ["protocol"], tool: "editor", confidence: 0.75, rationale: "Protocol drafting keyword" },
    { keywords: ["evidence"], tool: "evidence", confidence: 0.85, rationale: "Evidence intake keyword" },
    { keywords: ["pubmed"], tool: "evidence", confidence: 0.85, rationale: "PubMed ingestion keyword" },
    { keywords: ["clinicaltrials"], tool: "evidence", confidence: 0.8, rationale: "ClinicalTrials keyword" },
    { keywords: ["version"], tool: "version-control", confidence: 0.85, rationale: "Version control keyword" },
    { keywords: ["branch"], tool: "version-control", confidence: 0.8, rationale: "Branch workflow keyword" },
    { keywords: ["diff"], tool: "version-control", confidence: 0.8, rationale: "Diff review keyword" },
]

export function classifyProtocolEngineIntent(query: string): LocalHint | null {
    const match = matchRules(query, PROTOCOL_ENGINE_RULES)
    if (match) return match
    if (query.trim().length === 0) return null
    return {
        tool: "mission",
        confidence: 0.65,
        rationale: "General protocol workflow fallback",
    }
}
