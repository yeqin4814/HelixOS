import { parseSafetySignalNotes } from "@/lib/safety/signal-notes"
import {
  type SafetyAuditEntry,
  type SafetyLiteratureReviewItem,
  type SafetySignalDisplay,
  type SafetySignalDisplayState,
} from "@/components/features/safety/types"

export interface SafetySignalApiRecord {
  id: string
  productId: string
  productName?: string
  eventId: string
  eventName?: string
  state: SafetySignalDisplayState
  assignedToUser?: string | null
  sourceVersionId: string
  sourceVersion?: string
  sourcePeriod?: string
  confidence?: number
  faeers_count?: number
  literature_count?: number
  notes?: string | null
  updatedAt?: string
}

export interface SafetySignalTransitionApiRecord {
  id: string
  signalId: string
  fromState: SafetySignalDisplayState
  toState: SafetySignalDisplayState
  actor?: string
  rationale?: string
  createdAt?: string
}

export interface SafetySignalDetailApiResponse {
  signal?: SafetySignalApiRecord
  transitions?: SafetySignalTransitionApiRecord[]
}

export function formatRefreshLabel(updatedAt?: string) {
  if (!updatedAt) {
    return "Just now"
  }

  const parsed = new Date(updatedAt)
  if (Number.isNaN(parsed.getTime())) {
    return "Just now"
  }

  return parsed.toISOString().slice(0, 10)
}

export function toPriority(confidence: number, faersCount: number): SafetySignalDisplay["priority"] {
  if (confidence >= 0.9 || faersCount >= 10) {
    return "critical"
  }
  if (confidence >= 0.75 || faersCount >= 5) {
    return "high"
  }
  return "medium"
}

export function fromApi(signal: SafetySignalApiRecord): SafetySignalDisplay {
  const confidence = signal.confidence ?? 0
  const faersCount = signal.faeers_count ?? 0
  const product = signal.productName ?? signal.productId
  const event = signal.eventName ?? signal.eventId
  const sourceVersion = signal.sourceVersion ?? signal.sourceVersionId
  const parsedNotes = parseSafetySignalNotes(signal.notes)

  return {
    id: signal.id,
    product,
    event,
    state: signal.state,
    assignee: signal.assignedToUser ?? "Unassigned",
    updatedFromImport: true,
    sourceVersion,
    sourcePeriod: signal.sourcePeriod ?? "Unknown import window",
    priority: toPriority(confidence, faersCount),
    disproportionalityLabel: "Confidence",
    disproportionalityValue: `${Math.round(confidence * 100)}%`,
    literatureCount: signal.literature_count ?? 0,
    lastRefresh: formatRefreshLabel(signal.updatedAt),
    summary: parsedNotes.summary?.trim() || `${product} associated with ${event} is awaiting reviewer triage.`,
    evidence: [
      {
        id: `${signal.id}-faers`,
        kind: "faers",
        title: `${faersCount} FAERS reports in current source version`,
        detail: `Signal confidence ${(confidence * 100).toFixed(0)}% based on imported candidate scoring.`,
        provenance: sourceVersion,
        confidence: confidence >= 0.8 ? "high" : confidence >= 0.6 ? "medium" : "low",
      },
    ],
    literatureLinks: [],
    timeline: [
      {
        id: `${signal.id}-detected`,
        actor: "Safety import service",
        action: "Detected",
        timestamp: formatRefreshLabel(signal.updatedAt),
        note: `Candidate imported from ${sourceVersion}.`,
        source: "ai",
      },
    ],
    ruleBreakdown: {
      ruleName: "Signal prioritization",
      metric: "Confidence",
      observedValue: `${Math.round(confidence * 100)}%`,
      threshold: "70%",
    },
    aiAssessment: parsedNotes.acceptedAssessment,
    branchArtifacts: parsedNotes.branchArtifacts,
  }
}

export function toTimelineAction(state: SafetySignalDisplayState) {
  switch (state) {
    case "candidate":
      return "Candidate recorded"
    case "in_review":
      return "Moved to in review"
    case "monitor":
      return "Moved to monitoring"
    case "confirmed":
      return "Confirmed"
    case "closed":
      return "Closed"
    default:
      return "State updated"
  }
}

export function fromTransition(transition: SafetySignalTransitionApiRecord): SafetyAuditEntry {
  return {
    id: transition.id,
    actor: transition.actor?.trim() || "PV reviewer",
    action: toTimelineAction(transition.toState),
    timestamp: formatRefreshLabel(transition.createdAt),
    note: transition.rationale?.trim() || `Signal moved from ${transition.fromState} to ${transition.toState}.`,
    source: "human",
  }
}

export function mergeSignalDetail(
  signal: SafetySignalDisplay,
  detail: SafetySignalDetailApiResponse,
): SafetySignalDisplay {
  if (!detail.signal) {
    return signal
  }

  const hydratedSignal = fromApi(detail.signal)
  const hydratedTimeline = (detail.transitions ?? []).map(fromTransition)

  return {
    ...signal,
    ...hydratedSignal,
    state: signal.state !== "candidate" ? signal.state : hydratedSignal.state,
    assignee: signal.assignee !== "Unassigned" ? signal.assignee : hydratedSignal.assignee,
    literatureLinks: signal.literatureLinks?.length ? signal.literatureLinks : hydratedSignal.literatureLinks,
    evidence: signal.evidence.length ? signal.evidence : hydratedSignal.evidence,
    timeline: hydratedTimeline.length ? hydratedTimeline : signal.timeline,
    aiAssessment: signal.aiAssessment ?? hydratedSignal.aiAssessment,
    rationale: signal.rationale,
    lastExportArtifact: signal.lastExportArtifact,
  }
}

export function appendTimelineEntry(
  signal: SafetySignalDisplay,
  action: string,
  note: string,
  actor: string,
): SafetySignalDisplay["timeline"] {
  return [
    ...signal.timeline,
    {
      id: `${signal.id}-${action}-${signal.timeline.length + 1}`,
      actor,
      action,
      timestamp: "Just now",
      note,
      source: actor.toLowerCase().includes("agent") ? "ai" : "human",
    },
  ]
}

export function toLiteratureReviewItem(link: {
  id: string
  title: string
  pubmedId?: string
  pmcId?: string
  relevanceScore?: number
  status: "pending" | "accepted" | "rejected"
}): SafetyLiteratureReviewItem {
  return {
    id: link.id,
    title: link.title,
    pubmedId: link.pubmedId,
    pmcId: link.pmcId,
    relevanceScore: link.relevanceScore,
    status: link.status,
  }
}
