/**
 * Safety module display types
 *
 * Unified view model that bridges the API (SafetyCandidateSignal domain entities)
 * and the UI scaffold (SafetySignalRecord mock shape).  Components should import
 * from here rather than depending on either domain type directly.
 */

export type SafetySignalDisplayState =
  | "candidate"
  | "in_review"
  | "monitor"
  | "confirmed"
  | "closed"

export interface SafetyEvidenceItem {
  id: string
  kind: "faers" | "literature" | "internal"
  title: string
  detail: string
  provenance: string
  confidence: "high" | "medium" | "low"
  /** Elicit-inspired fields for literature items */
  relevanceScore?: number // 0–5
  supportingQuote?: string
  reviewerDecision?: "accepted" | "rejected" | "needs_review"
}

export interface SafetyAuditEntry {
  id: string
  actor: string
  action: string
  timestamp: string
  note: string
  /** pv-ai-label convention: was this emitted by the Safety Agent vs. a human? */
  source?: "ai" | "human"
}

export interface AiCitation {
  id: string
  sourceType: "faers_case" | "import_batch" | "detection_rule" | "literature"
  label: string
}

export interface SafetyAiSummaryDraft {
  text: string
  citations: AiCitation[]
}

export interface SafetyBranchArtifactDisplay {
  id: string
  label: string
  title: string
  summary: string
  provenance?: string
  reviewerDecision?: "accepted" | "rejected" | "needs_review"
  rows: Array<{
    label: string
    value: string
  }>
  generatedAt: string
}

export interface SafetyLiteratureReviewItem {
  id: string
  title: string
  pubmedId?: string
  pmcId?: string
  relevanceScore?: number
  status: "pending" | "accepted" | "rejected"
}

export interface SafetyScanResultLink {
  pubmedId?: string
  title: string
  journal?: string
  publicationDate?: string
  url: string
}

export interface SafetyScanReviewItem {
  id: string
  productId: string
  product: string
  eventId: string
  event: string
  sourceType: "faers" | "pubmed"
  sourceLabel: string
  summary: string
  confidence: number
  faersCount?: number
  pubmedCount?: number
  sampleLinks?: SafetyScanResultLink[]
  followUpSteps: string[]
  createdAt: string
}

export interface SafetyExportArtifactDisplay {
  format: "PDF" | "DOCX"
  fileName: string
  exportedAt: string
}

export interface SafetySignalDisplay {
  id: string
  product: string
  event: string
  state: SafetySignalDisplayState
  assignee: string
  updatedFromImport?: boolean
  lastExportArtifact?: SafetyExportArtifactDisplay
  sourceVersion: string
  sourcePeriod: string
  priority: "critical" | "high" | "medium"
  disproportionalityLabel: string
  disproportionalityValue: string
  literatureCount: number
  lastRefresh: string
  summary: string
  rationale?: string
  evidence: SafetyEvidenceItem[]
  literatureLinks?: SafetyLiteratureReviewItem[]
  timeline: SafetyAuditEntry[]
  branchArtifacts?: SafetyBranchArtifactDisplay[]
  /** Elicit-inspired: detection rule breakdown */
  ruleBreakdown?: {
    ruleName: string
    metric: string
    observedValue: string
    threshold: string
  }
  /** Elicit-inspired: AI-generated assessment stub */
  aiAssessment?: SafetyAiSummaryDraft
  faersAnalysis?: {
    drug: string
    totalReports: number
    dateFrom?: string
    dateTo?: string
    seriousOnly?: boolean
    signals: Array<{
      reaction: string
      count: number
      prr: number
      ror: number
      rorLower95: number
      rorUpper95: number
      ic025: number
      fdrPValue?: number
      isSignal: boolean
      isStrongSignal: boolean
    }>
  }
}

/** Pipeline funnel state counts — one per stage */
export interface PipelineStageCount {
  state: SafetySignalDisplayState
  label: string
  count: number
}

export const PIPELINE_STAGES: Array<{ state: SafetySignalDisplayState; label: string }> = [
  { state: "candidate", label: "Detected" },
  { state: "in_review", label: "Under Review" },
  { state: "monitor", label: "Monitoring" },
  { state: "confirmed", label: "Validated" },
  { state: "closed", label: "Closed" },
]

/** Derive funnel counts from a signal list */
export function computePipelineCounts(signals: SafetySignalDisplay[]): PipelineStageCount[] {
  const countByState = signals.reduce<Record<string, number>>((acc, s) => {
    acc[s.state] = (acc[s.state] ?? 0) + 1
    return acc
  }, {})
  return PIPELINE_STAGES.map((stage) => ({
    ...stage,
    count: countByState[stage.state] ?? 0,
  }))
}

/** Filter signals by state (undefined = all) */
export function filterSignals(
  signals: SafetySignalDisplay[],
  stateFilter: SafetySignalDisplayState | undefined,
): SafetySignalDisplay[] {
  if (!stateFilter) return signals
  return signals.filter((s) => s.state === stateFilter)
}

/** Generate the AI assessment stub for a signal */
export function buildAiAssessmentStub(signal: SafetySignalDisplay): SafetyAiSummaryDraft {
  const citations: AiCitation[] = [
    {
      id: "c1",
      sourceType: "faers_case",
      label: `${signal.sourceVersion} case cluster`,
    },
    {
      id: "c2",
      sourceType: "detection_rule",
      label: `${signal.disproportionalityLabel} > ${signal.ruleBreakdown?.threshold ?? "threshold"}`,
    },
    {
      id: "c3",
      sourceType: "import_batch",
      label: signal.sourceVersion,
    },
  ]

  const text = [
    `A disproportionate reporting signal was detected for ${signal.product} associated with ${signal.event} [1].`,
    `${signal.disproportionalityLabel} ${signal.disproportionalityValue}`,
    signal.ruleBreakdown
      ? `exceeds the configured threshold of ${signal.ruleBreakdown.threshold} per rule "${signal.ruleBreakdown.ruleName}" [2].`
      : `exceeds the configured detection threshold [2].`,
    `Evidence sourced from ${signal.sourceVersion}, period ${signal.sourcePeriod} [3].`,
  ].join(" ")

  return { text, citations }
}
