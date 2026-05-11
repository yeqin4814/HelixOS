"use client"

import { useEffect, useMemo, useState } from "react"
import {
  BookMarked,
  CheckCircle2,
  Clock3,
  FileSearch,
  FileText,
  FlaskConical,
  LayoutPanelLeft,
  SearchCheck,
  ShieldAlert,
  Sparkles,
} from "lucide-react"

import { useAuth } from "@/components/auth-context"
import { PageHeader } from "@/components/atomic/page-header"
import { cn } from "@/lib/utils"

import { DiscoveryTab } from "../discovery/DiscoveryTab"
import { SafetyAgentPanel } from "../agent/SafetyAgentPanel"
import { SafetyCommandBar } from "../agent/SafetyCommandBar"
import { AiAuditPanel } from "../audit/AiAuditPanel"
import { SignalAuditPanel } from "../audit/SignalAuditPanel"
import { SignalEvidencePanel } from "../evidence/SignalEvidencePanel"
import { ReviewValidateTab } from "../review/ReviewValidateTab"
import { ReportsTab } from "../reports/ReportsTab"
import { SignalDetailPanel } from "../signal/SignalDetailPanel"
import {
  type SafetyWorkspaceTab,
  useSafetyWorkspaceState,
} from "./use-safety-workspace-state"
import {
  type SafetyAuditEntry,
  type SafetyAiSummaryDraft,
  type SafetyExportArtifactDisplay,
  type SafetyLiteratureReviewItem,
  type SafetySignalDisplay,
  type SafetySignalDisplayState,
  computePipelineCounts,
  filterSignals,
} from "../types"

const FILTER_STORAGE_KEY = "safety-workspace-filters"

interface SafetyWorkspaceFilters {
  state?: SafetySignalDisplayState
  product?: string
  event?: string
  assignee?: string
  sourcePeriod?: string
  updatedFromImportOnly: boolean
}

interface SafetyImportSummaryBanner {
  candidateCount: number
  skippedDuplicateCount: number
  sourceVersion: string
}

interface SafetyMonitoredProductSnapshot {
  id: string
  name: string
  activeIngredient?: string
  status: string
}

interface SafetyConfigSnapshot {
  productCount: number
  eventCount: number
  cadenceSummary: string
}

interface SafetyDiagnosticsSnapshot {
  failedImports: Array<{ importId?: string; reason: string }>
  extractionFailures: Array<{ signalId?: string; reason: string }>
  citationGaps: Array<{ signalId?: string; reason: string }>
}

interface SafetySignalApiRecord {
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

interface SafetySignalTransitionApiRecord {
  id: string
  signalId: string
  fromState: SafetySignalDisplayState
  toState: SafetySignalDisplayState
  actor?: string
  rationale?: string
  createdAt?: string
}

interface SafetySignalDetailApiResponse {
  signal?: SafetySignalApiRecord
  transitions?: SafetySignalTransitionApiRecord[]
}

function formatRefreshLabel(updatedAt?: string) {
  if (!updatedAt) {
    return "Just now"
  }

  const parsed = new Date(updatedAt)
  if (Number.isNaN(parsed.getTime())) {
    return "Just now"
  }

  return parsed.toISOString().slice(0, 10)
}

function toPriority(confidence: number, faersCount: number): SafetySignalDisplay["priority"] {
  if (confidence >= 0.9 || faersCount >= 10) {
    return "critical"
  }
  if (confidence >= 0.75 || faersCount >= 5) {
    return "high"
  }
  return "medium"
}

function fromApi(signal: SafetySignalApiRecord): SafetySignalDisplay {
  const confidence = signal.confidence ?? 0
  const faersCount = signal.faeers_count ?? 0
  const product = signal.productName ?? signal.productId
  const event = signal.eventName ?? signal.eventId
  const sourceVersion = signal.sourceVersion ?? signal.sourceVersionId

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
    summary: signal.notes?.trim() || `${product} associated with ${event} is awaiting reviewer triage.`,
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
  }
}

function toTimelineAction(state: SafetySignalDisplayState) {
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

function fromTransition(transition: SafetySignalTransitionApiRecord): SafetyAuditEntry {
  return {
    id: transition.id,
    actor: transition.actor?.trim() || "PV reviewer",
    action: toTimelineAction(transition.toState),
    timestamp: formatRefreshLabel(transition.createdAt),
    note: transition.rationale?.trim() || `Signal moved from ${transition.fromState} to ${transition.toState}.`,
    source: "human",
  }
}

function mergeSignalDetail(signal: SafetySignalDisplay, detail: SafetySignalDetailApiResponse): SafetySignalDisplay {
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
    aiAssessment: signal.aiAssessment,
    rationale: signal.rationale,
    lastExportArtifact: signal.lastExportArtifact,
  }
}

function useSafetySignals() {
  const [signals, setSignals] = useState<SafetySignalDisplay[]>([])
  const [dataSource, setDataSource] = useState<"mock" | "api">("api")

  const refreshSignals = async () => {
    const res = await fetch("/api/safety/signals", { credentials: "include" })
    if (!res.ok) {
      throw new Error(`Failed to load safety signals (${res.status})`)
    }

    const data = (await res.json()) as { signals?: SafetySignalApiRecord[] }
    if (Array.isArray(data.signals)) {
      setSignals(data.signals.map(fromApi))
      setDataSource("api")
    }
  }

  useEffect(() => {
    let cancelled = false

    refreshSignals()
      .catch(() => undefined)
      .catch(() => undefined)

    return () => {
      cancelled = true
    }
  }, [])

  return { signals, setSignals, dataSource, refreshSignals }
}

function readStoredFilters(): SafetyWorkspaceFilters {
  if (typeof window === "undefined") {
    return { updatedFromImportOnly: false }
  }

  const raw = window.localStorage.getItem(FILTER_STORAGE_KEY)
  if (!raw) {
    return { updatedFromImportOnly: false }
  }

  try {
    const parsed = JSON.parse(raw) as Partial<SafetyWorkspaceFilters>
    return {
      state: parsed.state,
      product: parsed.product,
      event: parsed.event,
      assignee: parsed.assignee,
      sourcePeriod: parsed.sourcePeriod,
      updatedFromImportOnly: Boolean(parsed.updatedFromImportOnly),
    }
  } catch {
    return { updatedFromImportOnly: false }
  }
}

function appendTimelineEntry(signal: SafetySignalDisplay, action: string, note: string, actor: string): SafetySignalDisplay["timeline"] {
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

function toLiteratureReviewItem(link: {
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

export function SafetyTabWorkspace() {
  const { isPVScientist, user, role } = useOptionalAuth()
  const isPVAdmin = role === "pv_admin"
  const { signals, setSignals, dataSource, refreshSignals } = useSafetySignals()
  const [filters, setFilters] = useState<SafetyWorkspaceFilters>(() => readStoredFilters())
  const [literatureLoadingId, setLiteratureLoadingId] = useState<string | null>(null)
  const [draftLoadingId, setDraftLoadingId] = useState<string | null>(null)
  const [exportLoading, setExportLoading] = useState<{ signalId: string; format: "PDF" | "DOCX" } | null>(null)
  const [configSnapshot, setConfigSnapshot] = useState<SafetyConfigSnapshot | null>(null)
  const [monitoredProducts, setMonitoredProducts] = useState<SafetyMonitoredProductSnapshot[]>([])
  const [diagnosticsSnapshot, setDiagnosticsSnapshot] = useState<SafetyDiagnosticsSnapshot | null>(null)
  const workspaceState = useSafetyWorkspaceState(signals[0]?.id)
  const { activeTab, setActiveTab, activeSignalId, selectSignal, openSignalCase, rightPanelMode, setRightPanelMode } = workspaceState

  useEffect(() => {
    window.localStorage.setItem(FILTER_STORAGE_KEY, JSON.stringify(filters))
  }, [filters])

  useEffect(() => {
    let cancelled = false

    fetch("/api/safety/config", { credentials: "include" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { products?: SafetyMonitoredProductSnapshot[]; events?: unknown[]; rules?: Array<{ cadence?: string }> } | null) => {
        if (cancelled || !data) return
        const cadence = data.rules?.[0]?.cadence ?? "manual"
        setConfigSnapshot({
          productCount: data.products?.length ?? 0,
          eventCount: data.events?.length ?? 0,
          cadenceSummary: `${cadence} cadence`,
        })
        setMonitoredProducts(data.products ?? [])
      })
      .catch(() => undefined)

    fetch("/api/safety/diagnostics", { credentials: "include" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: Partial<SafetyDiagnosticsSnapshot> | null) => {
        if (cancelled || !data) return
        setDiagnosticsSnapshot({
          failedImports: data.failedImports ?? [],
          extractionFailures: data.extractionFailures ?? [],
          citationGaps: data.citationGaps ?? [],
        })
      })
      .catch(() => undefined)

    return () => {
      cancelled = true
    }
  }, [])

  const products = useMemo(() => Array.from(new Set(signals.map((signal) => signal.product))).sort(), [signals])
  const events = useMemo(() => Array.from(new Set(signals.map((signal) => signal.event))).sort(), [signals])
  const assignees = useMemo(() => Array.from(new Set(signals.map((signal) => signal.assignee))).sort(), [signals])
  const sourcePeriods = useMemo(() => Array.from(new Set(signals.map((signal) => signal.sourcePeriod))).sort(), [signals])

  const filteredSignals = useMemo(() => {
    let result = filterSignals(signals, filters.state)
    if (filters.product) result = result.filter((signal) => signal.product === filters.product)
    if (filters.event) result = result.filter((signal) => signal.event === filters.event)
    if (filters.assignee) result = result.filter((signal) => signal.assignee === filters.assignee)
    if (filters.sourcePeriod) result = result.filter((signal) => signal.sourcePeriod === filters.sourcePeriod)
    if (filters.updatedFromImportOnly) result = result.filter((signal) => signal.updatedFromImport)
    return result
  }, [signals, filters])

  const pipelineCounts = useMemo(() => computePipelineCounts(signals), [signals])

  const importSummary = useMemo<SafetyImportSummaryBanner | null>(() => {
    const latestSourceVersion = signals[0]?.sourceVersion
    if (!latestSourceVersion) return null

    return {
      candidateCount: signals.filter((signal) => signal.state === "candidate").length,
      skippedDuplicateCount: 0,
      sourceVersion: latestSourceVersion,
    }
  }, [signals])

  const selectedSignal = useMemo(
    () => {
      if (activeSignalId) {
        return signals.find((signal) => signal.id === activeSignalId) ?? filteredSignals.find((signal) => signal.id === activeSignalId)
      }

      if (activeTab === "discovery") {
        return undefined
      }

      return filteredSignals[0] ?? signals[0]
    },
    [activeSignalId, activeTab, filteredSignals, signals],
  )

  const selectedSignalExportLoading =
    exportLoading && selectedSignal && exportLoading.signalId === selectedSignal.id
      ? exportLoading.format
      : null

  useEffect(() => {
    if (activeTab === "discovery") {
      return
    }

    if (selectedSignal && selectedSignal.id !== activeSignalId) {
      selectSignal(selectedSignal.id)
    }
  }, [activeSignalId, activeTab, selectSignal, selectedSignal])

  useEffect(() => {
    if (!activeSignalId) {
      return
    }

    let cancelled = false

    fetch(`/api/safety/signals/${activeSignalId}`, { credentials: "include" })
      .then((res) => (res.ok ? res.json() : null))
      .then((detail: SafetySignalDetailApiResponse | null) => {
        if (cancelled || !detail?.signal) {
          return
        }

        setSignals((currentSignals) =>
          currentSignals.map((signal) =>
            signal.id === activeSignalId ? mergeSignalDetail(signal, detail) : signal,
          ),
        )
      })
      .catch(() => undefined)

    return () => {
      cancelled = true
    }
  }, [activeSignalId, setSignals])

  useEffect(() => {
    if (!selectedSignal || activeTab === "discovery" || selectedSignal.faersAnalysis) {
      return
    }

    let cancelled = false
    const now = new Date()
    const start = new Date(now)
    start.setMonth(start.getMonth() - 3)
    const params = new URLSearchParams({
      drug: selectedSignal.product,
      from: start.toISOString().slice(0, 10).replace(/-/g, ''),
      to: now.toISOString().slice(0, 10).replace(/-/g, ''),
    })

    fetch(`/api/safety/faers-signals?${params.toString()}`, { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: SafetySignalDisplay['faersAnalysis'] | null) => {
        if (cancelled || !data) {
          return
        }

        setSignals((currentSignals) =>
          currentSignals.map((signal) =>
            signal.id === selectedSignal.id
              ? {
                  ...signal,
                  faersAnalysis: data,
                }
              : signal,
          ),
        )
      })
      .catch(() => undefined)

    return () => {
      cancelled = true
    }
  }, [activeTab, selectedSignal, setSignals])

  const openCount = signals.filter((signal) => signal.state === "in_review" || signal.state === "candidate").length
  const activeWatchlistCount = monitoredProducts.filter((product) => product.status === "active").length
  const candidateCount = signals.filter((signal) => signal.state === "candidate").length
  const reportReadyCount = signals.filter(
    (signal) => signal.state === "confirmed" || Boolean(signal.aiAssessment) || Boolean(signal.lastExportArtifact),
  ).length
  const isStandaloneDiscovery = activeTab === "discovery"
  const isCanvasTab = activeTab === "review" || activeTab === "reports"
  const showAuxRail = !isStandaloneDiscovery && (!isCanvasTab || Boolean(activeSignalId))

  const scrollToMainPanel = () => {
    if (typeof window === "undefined") {
      return
    }

    window.document.getElementById("safety-main-panel")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    })
  }

  const scrollToCommandBar = () => {
    if (typeof window === "undefined") {
      return
    }

    window.document.getElementById("safety-command-bar")?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    })
  }

  const workflowGuide = (() => {
    if (activeTab === "discovery") {
      if (isPVAdmin && activeWatchlistCount === 0) {
        return {
          eyebrow: "Next step",
          title: "Add the first drug to the watch list",
          detail:
            "Start with a monitored product so the Safety Agent has something to scan across FAERS, PubMed, and the configured evidence sources.",
          primaryLabel: "Open watchlist workspace",
          onPrimary: scrollToMainPanel,
          secondaryLabel: "Review queue",
          onSecondary: () => setActiveTab("review"),
          steps: [
            "Add a drug and active ingredient.",
            "Confirm it is marked active in the watch list.",
            "Run the first scan to populate candidate signals.",
          ],
        }
      }

      if (isPVAdmin && candidateCount === 0) {
        return {
          eyebrow: "Next step",
          title: "Trigger a scan for watched drugs",
          detail:
            "The watch list is configured. Run a multi-source scan to detect weighted candidates and route them into Review & Validate.",
          primaryLabel: "Launch scan controls",
          onPrimary: scrollToMainPanel,
          secondaryLabel: "Open review queue",
          onSecondary: () => setActiveTab("review"),
          steps: [
            "Keep FAERS and PubMed enabled unless you are narrowing scope.",
            "Set the date window based on the surveillance period.",
            "Review the agent-weighted output once import completes.",
          ],
        }
      }

      if (candidateCount > 0) {
        return {
          eyebrow: "Next step",
          title: "Move fresh detections into review",
          detail:
            "Discovery has surfaced candidates. The next useful action is to triage the highest-confidence items in the review queue rather than stay in browse mode.",
          primaryLabel: "Open Review & Validate",
          onPrimary: () => setActiveTab("review"),
          secondaryLabel: "Inspect detected signals",
          onSecondary: scrollToMainPanel,
          steps: [
            "Open the highest-priority candidate.",
            "Assign ownership and move it into review.",
            "Use evidence and literature to validate or monitor.",
          ],
        }
      }

      return {
        eyebrow: "Next step",
        title: "Inspect the discovery workspace",
        detail:
          "Use discovery to search existing detections and literature coverage. When new candidates appear, the review queue becomes the main work surface.",
        primaryLabel: "Focus discovery surface",
        onPrimary: scrollToMainPanel,
        steps: [
          "Search by drug or adverse event.",
          "Compare literature-heavy signals.",
          "Hand off weighted candidates to review.",
        ],
      }
    }

    if (activeTab === "review") {
      if (!selectedSignal) {
        return {
          eyebrow: "Next step",
          title: "Open the highest-priority candidate",
          detail:
            "Review is queue-first. Start with the most urgent candidate so the agent detail rail and evidence panels stay anchored on one signal.",
          primaryLabel: "Focus queue",
          onPrimary: scrollToMainPanel,
          secondaryLabel: candidateCount > 0 ? "Back to Discovery" : undefined,
          onSecondary: candidateCount > 0 ? () => setActiveTab("discovery") : undefined,
          steps: [
            "Select a candidate from the queue.",
            "Assign it to a reviewer.",
            "Advance it to in-review once accepted.",
          ],
        }
      }

      if (selectedSignal.assignee === "Unassigned") {
        return {
          eyebrow: "Next step",
          title: `Claim ${selectedSignal.product} / ${selectedSignal.event}`,
          detail:
            "This signal is still unassigned. Claiming it keeps ownership explicit and unlocks the next review state transition.",
          primaryLabel: "Assign to me",
          onPrimary: () => assignSignalToCurrentReviewer(selectedSignal.id),
          secondaryLabel: "Inspect evidence",
          onSecondary: () => setRightPanelMode("detail"),
          steps: [
            "Claim the signal.",
            "Review FAERS and literature evidence.",
            "Move it into formal review when ready.",
          ],
        }
      }

      if (selectedSignal.state === "candidate") {
        return {
          eyebrow: "Next step",
          title: "Advance the claimed signal into review",
          detail:
            "Ownership is set. Promote this candidate into active review so audit trail, literature triage, and AI drafting all align on one working state.",
          primaryLabel: "Move to in review",
          onPrimary: () => moveSignalToInReview(selectedSignal.id),
          secondaryLabel: "Check evidence rail",
          onSecondary: () => setRightPanelMode("detail"),
          steps: [
            "Validate the core signal summary.",
            "Confirm evidence supports continued review.",
            "Transition and continue in the detail rail.",
          ],
        }
      }

      return {
        eyebrow: "Next step",
        title: "Continue evidence-backed validation",
        detail:
          "The signal is already in an active review state. The central job is now evidence triage, literature refresh, and drafting a reviewer-ready assessment.",
        primaryLabel: "Generate AI draft",
        onPrimary: () => generateAiDraft(selectedSignal.id),
        secondaryLabel: "Open reports",
        onSecondary: () => setActiveTab("reports"),
        steps: [
          "Refresh literature if evidence is stale.",
          "Record reviewer rationale alongside the AI draft.",
          "Export a narrative once validation is complete.",
        ],
      }
    }

    if (selectedSignal) {
      return {
        eyebrow: "Next step",
        title: "Generate a reviewer-ready narrative",
        detail:
          "Reports should be the last mile. Use the selected signal to export a summary after evidence, rationale, and review status are in place.",
        primaryLabel: "Generate PDF summary",
        onPrimary: () => generateExport(selectedSignal.id, "PDF"),
        secondaryLabel: "Return to review",
        onSecondary: () => setActiveTab("review"),
        steps: [
          "Confirm the review state and rationale are current.",
          "Generate an export artifact.",
          "Use audit and citations for traceability.",
        ],
      }
    }

    return {
      eyebrow: "Next step",
      title: "Choose a signal before drafting reports",
      detail:
        "Reports work best when they are anchored on a reviewed signal. Select a candidate from Review & Validate first, then return here for export.",
      primaryLabel: "Open review queue",
      onPrimary: () => setActiveTab("review"),
      steps: [
        "Choose the signal that needs reporting.",
        "Verify evidence and reviewer rationale.",
        "Generate the final narrative artifact.",
      ],
    }
  })()

  const updateSignal = (signalId: string, updater: (signal: SafetySignalDisplay) => SafetySignalDisplay) => {
    setSignals((currentSignals) => currentSignals.map((signal) => (signal.id === signalId ? updater(signal) : signal)))
    selectSignal(signalId)
  }

  const assignSignalToCurrentReviewer = async (signalId: string) => {
    const reviewerId = user?.id ?? "pv-reviewer-1"

    updateSignal(signalId, (signal) => ({
      ...signal,
      assignee: reviewerId,
      timeline: appendTimelineEntry(signal, "Assigned", "Signal assigned from queue quick action.", reviewerId),
    }))

    const response = await fetch(`/api/safety/signals/${signalId}`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        assignedToUser: reviewerId,
        rationale: "Signal assigned from queue quick action.",
      }),
    })

    if (!response.ok) return

    await refreshSignals()
    selectSignal(signalId)
  }

  const unassignSignal = async (signalId: string) => {
    updateSignal(signalId, (signal) => ({
      ...signal,
      assignee: "Unassigned",
      timeline: appendTimelineEntry(signal, "Unassigned", "Signal returned to the unassigned triage pool.", user?.id ?? "pv-reviewer-1"),
    }))

    const response = await fetch(`/api/safety/signals/${signalId}`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        assignedToUser: null,
        rationale: "Signal returned to the unassigned triage pool.",
      }),
    })

    if (!response.ok) return

    await refreshSignals()
    selectSignal(signalId)
  }

  const moveSignalToInReview = async (signalId: string) => {
    const signal = signals.find((entry) => entry.id === signalId)
    if (!signal || signal.assignee === "Unassigned" || signal.state === "in_review") {
      return
    }

    updateSignal(signalId, (currentSignal) => ({
      ...currentSignal,
      state: "in_review",
      timeline: appendTimelineEntry(
        currentSignal,
        "Moved to in review",
        "Reviewer accepted the signal for first-pass evaluation.",
        user?.id ?? "pv-reviewer-1",
      ),
    }))

    const response = await fetch(`/api/safety/signals/${signalId}/transition`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        toState: "in_review",
        rationale: "Reviewer accepted the signal for first-pass evaluation.",
      }),
    })

    if (!response.ok) return

    await refreshSignals()
    selectSignal(signalId)
  }

  const transitionSignalState = async (signalId: string, toState: "monitor" | "confirmed" | "closed", rationale: string) => {
    const signal = signals.find((entry) => entry.id === signalId)
    if (!signal || !rationale.trim()) {
      return
    }

    updateSignal(signalId, (currentSignal) => ({
      ...currentSignal,
      state: toState,
      rationale: rationale.trim(),
      timeline: appendTimelineEntry(
        currentSignal,
        toTimelineAction(toState),
        rationale.trim(),
        user?.id ?? "pv-reviewer-1",
      ),
    }))

    const response = await fetch(`/api/safety/signals/${signalId}/transition`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        toState,
        rationale: rationale.trim(),
      }),
    })

    if (!response.ok) return

    await refreshSignals()
    selectSignal(signalId)
  }

  const reviewLiterature = (signalId: string, literatureId: string, status: "accepted" | "rejected") => {
    fetch(`/api/safety/signals/${signalId}/literature/${literatureId}`, {
      method: "PATCH",
      credentials: "include",
      body: JSON.stringify({ status }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((payload: { link?: { id: string; status: "accepted" | "rejected" } } | null) => {
        updateSignal(signalId, (signal) => ({
          ...signal,
          literatureLinks: (signal.literatureLinks ?? []).map((link) =>
            link.id === literatureId ? { ...link, status: payload?.link?.status ?? status } : link,
          ),
          timeline: appendTimelineEntry(signal, `Literature ${status}`, `Reviewer marked linked literature as ${status}.`, "pv-reviewer-1"),
        }))
      })
      .catch(() => {
        updateSignal(signalId, (signal) => ({
          ...signal,
          literatureLinks: (signal.literatureLinks ?? []).map((link) =>
            link.id === literatureId ? { ...link, status } : link,
          ),
          timeline: appendTimelineEntry(signal, `Literature ${status}`, `Reviewer marked linked literature as ${status}.`, "pv-reviewer-1"),
        }))
      })
  }

  const refreshLiterature = async (signalId: string) => {
    setLiteratureLoadingId(signalId)
    try {
      const response = await fetch(`/api/safety/signals/${signalId}/literature`, {
        method: "POST",
        credentials: "include",
      })
      if (!response.ok) return

      const payload = (await response.json()) as {
        links?: Array<{
          id: string
          title: string
          pubmedId?: string
          pmcId?: string
          relevanceScore?: number
          status: "pending" | "accepted" | "rejected"
        }>
      }

      updateSignal(signalId, (signal) => ({
        ...signal,
        literatureCount: payload.links?.length ?? signal.literatureCount,
        literatureLinks: (payload.links ?? []).map(toLiteratureReviewItem),
        timeline: appendTimelineEntry(signal, "Literature refreshed", "Signal-scoped PubMed and PMC evidence refreshed in the detail panel.", "pv-reviewer-1"),
      }))
    } finally {
      setLiteratureLoadingId((current) => (current === signalId ? null : current))
    }
  }

  const generateAiDraft = async (signalId: string) => {
    setDraftLoadingId(signalId)
    try {
      const response = await fetch(`/api/safety/signals/${signalId}/summary-draft`, {
        method: "POST",
        credentials: "include",
      })
      if (!response.ok) return

      const payload = (await response.json()) as {
        reviewerRationale?: string
        draft: SafetyAiSummaryDraft
      }

      updateSignal(signalId, (signal) => ({
        ...signal,
        aiAssessment: payload.draft,
        rationale: payload.reviewerRationale ?? signal.rationale,
        timeline: appendTimelineEntry(signal, "AI draft generated", "Citation-backed AI summary draft generated from linked signal evidence.", "Safety Agent"),
      }))
    } finally {
      setDraftLoadingId((current) => (current === signalId ? null : current))
    }
  }

  const generateExport = async (signalId: string, format: "PDF" | "DOCX") => {
    setExportLoading({ signalId, format })
    try {
      const response = await fetch(`/api/safety/signals/${signalId}/export`, {
        method: "POST",
        credentials: "include",
        body: JSON.stringify({ format }),
      })
      if (!response.ok) return

      const payload = (await response.json()) as {
        artifact: {
          exportFormat: "PDF" | "DOCX"
          fileName: string
          exportedAt: string
        }
      }

      const lastExportArtifact: SafetyExportArtifactDisplay = {
        format: payload.artifact.exportFormat,
        fileName: payload.artifact.fileName,
        exportedAt: payload.artifact.exportedAt,
      }

      updateSignal(signalId, (signal) => ({
        ...signal,
        lastExportArtifact,
        timeline: appendTimelineEntry(signal, "Export generated", `Generated ${payload.artifact.exportFormat} reviewer summary ${payload.artifact.fileName}.`, "pv-reviewer-1"),
      }))
    } finally {
      setExportLoading((current) => (current?.signalId === signalId ? null : current))
    }
  }

  return (
    <div className="relative min-h-[calc(100vh-theme(spacing.20))] bg-background text-foreground">
      <a
        href="#safety-main-content"
        className="sr-only absolute left-4 top-4 z-50 rounded-full bg-slate-950 px-4 py-2 text-xs font-black uppercase tracking-[0.18em] text-white focus:not-sr-only"
      >
        Skip to main content
      </a>

      <div className="flex w-full flex-col gap-6 px-4 pb-28 pt-6 md:px-6 xl:px-8">
        {isStandaloneDiscovery ? null : isCanvasTab ? (
          <SafetyCanvasHero
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            activeWatchlistCount={activeWatchlistCount}
            openCount={openCount}
            candidateCount={candidateCount}
            reportReadyCount={reportReadyCount}
            onOpenCommandBar={scrollToCommandBar}
          />
        ) : (
          <PageHeader
            title="Safety"
            secondaryTitle="Workspace"
            description="Evidence-first pharmacovigilance workflow with guided next actions for discovery, review, validation, and reporting."
            badge="PV Signal Desk"
            badgeVariant="amber"
            icon={ShieldAlert}
            className="rounded-[28px] border border-slate-200 bg-white/88 px-6 py-6 shadow-premium backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.03] dark:shadow-[0_24px_80px_-32px_rgba(0,0,0,0.8)]"
          >
            <div className="flex flex-wrap gap-3">
              <MetricCard label="Open review" value={String(openCount)} sublabel="signals" icon={FileSearch} tone="rose" />
              <MetricCard label="Fresh import" value="03:18" sublabel="UTC" icon={Clock3} tone="amber" />
              <MetricCard label="Citation trace" value="97%" sublabel="usable" icon={BookMarked} tone="sky" />
            </div>
          </PageHeader>
        )}

        <div className={cn("grid gap-5", isStandaloneDiscovery ? "grid-cols-1" : isCanvasTab ? (showAuxRail ? "xl:grid-cols-[minmax(0,1fr)_420px]" : "grid-cols-1") : "xl:grid-cols-[260px_minmax(0,1fr)_420px]")}>
          {!isStandaloneDiscovery && !isCanvasTab ? (
            <aside className="space-y-4 xl:sticky xl:top-6 xl:self-start">
              <SafetyWorkflowSidebar
                activeTab={activeTab}
                onSelectTab={setActiveTab}
                activeWatchlistCount={activeWatchlistCount}
                reviewQueueCount={openCount}
                reportReadyCount={reportReadyCount}
              />
            </aside>
          ) : null}

          <main id="safety-main-content" className="min-w-0 space-y-5">
            {!isStandaloneDiscovery && !isCanvasTab ? <NextStepCard activeTab={activeTab} guide={workflowGuide} /> : null}

            <div id="safety-main-panel">
              {activeTab === "discovery" ? (
                <DiscoveryTab
                  signals={signals}
                  activeSignalId={selectedSignal?.id}
                  onSelectSignal={selectSignal}
                  onOpenSignalCase={openSignalCase}
                  onOpenZone={setActiveTab}
                  isPVAdmin={isPVAdmin}
                  monitoredProducts={monitoredProducts}
                  canvasMode={true}
                  onScanComplete={refreshSignals}
                  onProductAdded={() => {
                    fetch("/api/safety/config", { credentials: "include" })
                      .then((res) => (res.ok ? res.json() : null))
                      .then((data: { products?: SafetyMonitoredProductSnapshot[] } | null) => {
                        if (data?.products) setMonitoredProducts(data.products)
                      })
                      .catch(() => undefined)
                  }}
                />
              ) : null}
              {activeTab === "review" ? (
                <ReviewValidateTab
                  signals={filteredSignals}
                  selectedId={selectedSignal?.id}
                  products={products}
                  events={events}
                  assignees={assignees}
                  sourcePeriods={sourcePeriods}
                  pipelineCounts={pipelineCounts}
                  importSummary={importSummary}
                  filters={filters}
                  onSelect={selectSignal}
                  onAssignToMe={assignSignalToCurrentReviewer}
                  onUnassign={unassignSignal}
                  onMoveToInReview={moveSignalToInReview}
                  onStateChange={(state) => setFilters((current) => ({ ...current, state }))}
                  onProductChange={(product) => setFilters((current) => ({ ...current, product }))}
                  onEventChange={(event) => setFilters((current) => ({ ...current, event }))}
                  onAssigneeChange={(assignee) => setFilters((current) => ({ ...current, assignee }))}
                  onSourcePeriodChange={(sourcePeriod) => setFilters((current) => ({ ...current, sourcePeriod }))}
                  onUpdatedFromImportChange={(updatedFromImportOnly) =>
                    setFilters((current) => ({ ...current, updatedFromImportOnly }))
                  }
                />
              ) : null}
              {activeTab === "reports" ? (
                <ReportsTab
                  signal={selectedSignal}
                  canViewAiAudit={isPVScientist}
                  onGenerateExport={generateExport}
                  exportLoading={selectedSignalExportLoading}
                />
              ) : null}
            </div>
          </main>

          {showAuxRail ? (
            <section className="space-y-5 xl:sticky xl:top-6 xl:self-start">
              {rightPanelMode === "detail" && selectedSignal ? (
                <>
                  <SignalDetailPanel
                    signal={selectedSignal}
                    onAssignToMe={assignSignalToCurrentReviewer}
                    onUnassign={unassignSignal}
                    onMoveToInReview={moveSignalToInReview}
                    onProtectedStateChange={transitionSignalState}
                    onRefreshLiterature={refreshLiterature}
                    onGenerateAiDraft={generateAiDraft}
                    onReviewLiterature={reviewLiterature}
                    onGenerateExport={generateExport}
                    currentReviewerLabel={user?.id ?? "pv-reviewer-1"}
                    literatureLoading={literatureLoadingId === selectedSignal.id}
                    draftLoading={draftLoadingId === selectedSignal.id}
                    exportLoading={selectedSignalExportLoading}
                  />
                  <SafetyAgentPanel
                    activeTab={activeTab}
                    activeSignal={selectedSignal}
                  />
                  <SignalEvidencePanel signal={selectedSignal} />
                  {activeTab === "reports" ? (
                    <AiAuditPanel
                      entries={selectedSignal.timeline.filter((entry) => entry.source === "ai")}
                      canView={isPVScientist}
                    />
                  ) : null}
                  <SignalAuditPanel signalId={selectedSignal.id} fallbackTimeline={selectedSignal.timeline} />
                  {activeTab !== "reports" ? (
                    <PilotHardeningPanel configSnapshot={configSnapshot} diagnosticsSnapshot={diagnosticsSnapshot} />
                  ) : null}
                </>
              ) : (
                <SafetyAgentPanel
                  activeTab={activeTab}
                  activeSignal={selectedSignal}
                />
              )}
            </section>
          ) : null}
        </div>
      </div>

      {/* Elicit-style sticky command bar — primary agent interaction surface */}
      {!isStandaloneDiscovery ? (
        <div id="safety-command-bar">
          <SafetyCommandBar
            activeTab={activeTab}
            signalId={selectedSignal?.id}
            signalLabel={
              selectedSignal
                ? `${selectedSignal.product} / ${selectedSignal.event}`
                : undefined
            }
          />
        </div>
      ) : null}
    </div>
  )
}

function useOptionalAuth() {
  try {
    return useAuth()
  } catch {
    return { isPVScientist: false, user: null, role: "admin" as const }
  }
}

function PilotHardeningPanel({
  configSnapshot,
  diagnosticsSnapshot,
}: {
  configSnapshot: SafetyConfigSnapshot | null
  diagnosticsSnapshot: SafetyDiagnosticsSnapshot | null
}) {
  const failedImports = diagnosticsSnapshot?.failedImports ?? []
  const extractionFailures = diagnosticsSnapshot?.extractionFailures ?? []
  const citationGaps = diagnosticsSnapshot?.citationGaps ?? []

  return (
    <div className="rounded-[28px] border border-slate-200 bg-white/92 p-5 shadow-premium backdrop-blur-xl dark:border-white/10 dark:bg-stone-950/72 dark:shadow-[0_28px_90px_-50px_rgba(0,0,0,0.9)]">
      <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.28em] text-slate-400 dark:text-stone-500">
        <ShieldAlert className="h-3.5 w-3.5" />
        Pilot Readiness
      </div>

      <div className="mt-4 rounded-[20px] border border-slate-200 bg-slate-50 p-4 dark:border-white/8 dark:bg-white/[0.03]">
        <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-400 dark:text-stone-500">Configuration</p>
        <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-stone-100">{configSnapshot?.cadenceSummary ?? "Loading cadence..."}</p>
        <p className="mt-1 text-xs text-slate-500 dark:text-stone-400">
          {configSnapshot ? `${configSnapshot.productCount} products · ${configSnapshot.eventCount} events` : "Loading monitored products and events..."}
        </p>
      </div>

      <div className="mt-4 rounded-[20px] border border-slate-200 bg-slate-50 p-4 dark:border-white/8 dark:bg-white/[0.03]">
        <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-400 dark:text-stone-500">Diagnostics</p>
        <div className="mt-3 space-y-2 text-sm text-slate-700 dark:text-stone-300">
          {diagnosticsSnapshot ? (
            <>
              {failedImports.map((item, index) => (
                <p key={`failed-import-${index}`}>{item.reason}</p>
              ))}
              {extractionFailures.map((item, index) => (
                <p key={`extraction-${index}`}>{item.reason}</p>
              ))}
              {citationGaps.map((item, index) => (
                <p key={`citation-${index}`}>{item.reason}</p>
              ))}
              {failedImports.length === 0 && extractionFailures.length === 0 && citationGaps.length === 0 ? (
                <p className="text-slate-500 dark:text-stone-500">No active pilot diagnostics.</p>
              ) : null}
            </>
          ) : (
            <p className="text-slate-500 dark:text-stone-500">Loading pilot diagnostics...</p>
          )}
        </div>
      </div>
    </div>
  )
}

function MetricCard({
  label,
  value,
  sublabel,
  icon: Icon,
  tone,
}: {
  label: string
  value: string
  sublabel: string
  icon: typeof ShieldAlert
  tone: "rose" | "amber" | "sky"
}) {
  const toneClass = {
    rose: "from-rose-100 to-rose-50 text-rose-900 dark:from-rose-500/22 dark:to-rose-800/12 dark:text-rose-100",
    amber: "from-amber-100 to-amber-50 text-amber-900 dark:from-amber-400/22 dark:to-amber-800/12 dark:text-amber-100",
    sky: "from-sky-100 to-sky-50 text-sky-900 dark:from-sky-400/22 dark:to-sky-800/12 dark:text-sky-100",
  }[tone]

  return (
    <div className={cn("min-w-[130px] rounded-[20px] border border-white/40 bg-gradient-to-br px-4 py-3 dark:border-white/10", toneClass)}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-[10px] font-black uppercase tracking-[0.22em]">{label}</p>
        <Icon className="h-4 w-4" />
      </div>
      <div className="mt-3 flex items-end gap-2">
        <span className="text-2xl font-black tracking-tight">{value}</span>
        <span className="pb-1 text-[10px] font-black uppercase tracking-[0.18em] text-current/60">{sublabel}</span>
      </div>
    </div>
  )
}

function SafetyWorkflowSidebar({
  activeTab,
  onSelectTab,
  activeWatchlistCount,
  reviewQueueCount,
  reportReadyCount,
}: {
  activeTab: SafetyWorkspaceTab
  onSelectTab: (tab: SafetyWorkspaceTab) => void
  activeWatchlistCount: number
  reviewQueueCount: number
  reportReadyCount: number
}) {
  const items: Array<{
    tab: SafetyWorkspaceTab
    label: string
    description: string
    count: number
    icon: typeof SearchCheck
  }> = [
    {
      tab: "discovery",
      label: "Discovery",
      description: "Watch list, scan controls, and newly detected signals.",
      count: activeWatchlistCount,
      icon: SearchCheck,
    },
    {
      tab: "review",
      label: "Review & Validate",
      description: "Queue-first triage, ownership, and evidence-backed validation.",
      count: reviewQueueCount,
      icon: FlaskConical,
    },
    {
      tab: "reports",
      label: "Reports",
      description: "Narrative output, exports, and audit-ready deliverables.",
      count: reportReadyCount,
      icon: FileText,
    },
  ]

  const activeIndex = items.findIndex((item) => item.tab === activeTab)

  return (
    <div className="rounded-[28px] border border-slate-200 bg-white/92 p-4 shadow-premium backdrop-blur-xl dark:border-white/10 dark:bg-stone-950/72 dark:shadow-[0_24px_80px_-40px_rgba(0,0,0,0.9)]">
      <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.22em] text-slate-400 dark:text-stone-500">
        <LayoutPanelLeft className="h-3.5 w-3.5" />
        Safety workflow
      </div>

      <div className="mt-4 space-y-2">
        {items.map((item, index) => {
          const Icon = item.icon
          const isActive = activeTab === item.tab
          const isComplete = index < activeIndex

          return (
            <button
              key={item.tab}
              type="button"
              onClick={() => onSelectTab(item.tab)}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "w-full rounded-[20px] border px-4 py-4 text-left transition",
                isActive
                  ? "border-slate-900 bg-slate-950 text-white shadow-[0_20px_40px_-26px_rgba(15,23,42,0.65)] dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950"
                  : "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300 hover:bg-white dark:border-white/8 dark:bg-white/[0.03] dark:text-stone-200 dark:hover:border-white/16 dark:hover:bg-white/[0.06]",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="flex flex-col items-center gap-1.5">
                    <span
                      className={cn(
                        "flex h-7 w-7 items-center justify-center rounded-full border text-[10px] font-black uppercase tracking-[0.18em]",
                        isActive
                          ? "border-white/15 bg-white/10 text-white dark:border-stone-900/10 dark:bg-stone-950/10 dark:text-stone-950"
                          : isComplete
                            ? "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-400/20 dark:bg-emerald-500/12 dark:text-emerald-200"
                            : "border-slate-200 bg-white text-slate-500 dark:border-white/10 dark:bg-white/[0.05] dark:text-stone-400",
                      )}
                    >
                      {isComplete ? <CheckCircle2 className="h-3.5 w-3.5" /> : index + 1}
                    </span>
                    {index < items.length - 1 ? (
                      <span
                        aria-hidden="true"
                        className={cn(
                          "h-8 w-px rounded-full",
                          index < activeIndex ? "bg-emerald-300 dark:bg-emerald-400/30" : "bg-slate-200 dark:bg-white/10",
                        )}
                      />
                    ) : null}
                  </div>
                  <span
                    className={cn(
                      "mt-0.5 rounded-[14px] border p-2",
                      isActive
                        ? "border-white/15 bg-white/10 dark:border-stone-900/10 dark:bg-stone-950/10"
                        : "border-slate-200 bg-white dark:border-white/10 dark:bg-white/[0.05]",
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold">{item.label}</p>
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-[0.16em]",
                          isActive
                            ? "bg-white/12 text-white dark:bg-stone-950/12 dark:text-stone-900"
                            : isComplete
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200"
                              : "bg-slate-200 text-slate-600 dark:bg-white/[0.06] dark:text-stone-400",
                        )}
                      >
                        {isActive ? "Current" : isComplete ? "Ready" : "Upcoming"}
                      </span>
                    </div>
                    <p
                      className={cn(
                        "mt-1 text-xs leading-5",
                        isActive ? "text-white/72 dark:text-stone-800" : "text-slate-500 dark:text-stone-400",
                      )}
                    >
                      {item.description}
                    </p>
                  </div>
                </div>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.18em]",
                    isActive
                      ? "bg-white/12 text-white dark:bg-stone-950/12 dark:text-stone-900"
                      : "bg-slate-200 text-slate-700 dark:bg-white/[0.08] dark:text-stone-300",
                  )}
                >
                  {item.count}
                </span>
              </div>
            </button>
          )
        })}
      </div>

      <div className="mt-4 rounded-[20px] border border-slate-200 bg-slate-50/90 p-4 dark:border-white/8 dark:bg-white/[0.03]">
        <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-400 dark:text-stone-500">
          Workflow status
        </p>
        <div className="mt-3 space-y-2">
          {items.map((item, index) => {
            const state = index === activeIndex ? "current" : index < activeIndex ? "completed" : "upcoming"

            return (
              <div
                key={`${item.tab}-status`}
                className={cn(
                  "flex items-center justify-between rounded-[16px] border px-3 py-2.5 text-sm",
                  state === "current"
                    ? "border-slate-900 bg-white text-slate-900 dark:border-stone-100 dark:bg-white/[0.06] dark:text-stone-100"
                    : state === "completed"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-400/15 dark:bg-emerald-500/8 dark:text-emerald-200"
                      : "border-slate-200 bg-transparent text-slate-500 dark:border-white/8 dark:text-stone-400",
                )}
              >
                <span className="font-medium">{item.label}</span>
                <span className="text-[10px] font-black uppercase tracking-[0.18em]">
                  {state === "current" ? "In focus" : state === "completed" ? "Prepared" : "Next"}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function NextStepCard({
  activeTab,
  guide,
}: {
  activeTab: SafetyWorkspaceTab
  guide: {
    eyebrow: string
    title: string
    detail: string
    primaryLabel: string
    onPrimary?: () => void
    secondaryLabel?: string
    onSecondary?: () => void
    steps: string[]
  }
}) {
  const stages: Array<{ tab: SafetyWorkspaceTab; label: string }> = [
    { tab: "discovery", label: "Discovery" },
    { tab: "review", label: "Review & Validate" },
    { tab: "reports", label: "Reports" },
  ]
  const activeIndex = stages.findIndex((stage) => stage.tab === activeTab)
  const handoff =
    activeTab === "discovery"
      ? "Hand off weighted candidates into Review & Validate once the scan completes."
      : activeTab === "review"
        ? "Move into Reports when evidence, rationale, and final disposition are stable."
        : "Return to Review & Validate if new evidence changes the narrative."

  return (
    <section className="rounded-[28px] border border-slate-200 bg-white/95 p-5 shadow-premium backdrop-blur-xl dark:border-white/10 dark:bg-stone-950/72 dark:shadow-[0_24px_80px_-40px_rgba(0,0,0,0.9)]">
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-4 dark:border-white/10">
        {stages.map((stage, index) => {
          const state = index === activeIndex ? "current" : index < activeIndex ? "completed" : "upcoming"

          return (
            <div key={stage.tab} className="flex items-center gap-2">
              <span
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.18em]",
                  state === "current"
                    ? "border-slate-900 bg-slate-950 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950"
                    : state === "completed"
                      ? "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-400/20 dark:bg-emerald-500/10 dark:text-emerald-200"
                      : "border-slate-200 bg-slate-50 text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-stone-400",
                )}
              >
                {state === "completed" ? <CheckCircle2 className="h-3.5 w-3.5" /> : <span>{index + 1}</span>}
                {stage.label}
              </span>
              {index < stages.length - 1 ? <span className="text-slate-300 dark:text-stone-700">/</span> : null}
            </div>
          )
        })}
      </div>

      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.24em] text-slate-400 dark:text-stone-500">
            <Sparkles className="h-3.5 w-3.5" />
            {guide.eyebrow}
          </div>
          <h2 className="mt-3 font-serif text-[1.9rem] leading-tight text-slate-950 dark:text-stone-50">
            {guide.title}
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-stone-400">{guide.detail}</p>
        </div>

        <div className="shrink-0 space-y-3 lg:max-w-[320px]">
          <div className="rounded-[20px] border border-slate-200 bg-slate-50/90 p-4 dark:border-white/10 dark:bg-white/[0.03]">
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-400 dark:text-stone-500">Stage handoff</p>
            <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-stone-100">{stages[activeIndex]?.label}</p>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-stone-400">{handoff}</p>
          </div>

          <div className="flex flex-wrap gap-2 lg:justify-end">
            <button
              type="button"
              onClick={guide.onPrimary}
              className="inline-flex items-center gap-2 rounded-full border border-slate-900 bg-slate-950 px-4 py-2.5 text-[10px] font-black uppercase tracking-[0.22em] text-white transition hover:bg-slate-800 dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950 dark:hover:bg-stone-200"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {guide.primaryLabel}
            </button>
            {guide.secondaryLabel ? (
              <button
                type="button"
                onClick={guide.onSecondary}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2.5 text-[10px] font-black uppercase tracking-[0.22em] text-slate-700 transition hover:border-slate-300 hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-stone-200 dark:hover:border-white/16 dark:hover:bg-white/[0.08]"
              >
                {guide.secondaryLabel}
              </button>
            ) : null}
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-3 lg:grid-cols-3">
        {guide.steps.map((step, index) => (
          <div
            key={`${step}-${index}`}
            className={cn(
              "rounded-[20px] border px-4 py-4",
              index === 0
                ? "border-amber-300 bg-amber-50/85 dark:border-amber-400/20 dark:bg-amber-500/10"
                : "border-slate-200 bg-slate-50/85 dark:border-white/8 dark:bg-white/[0.03]",
            )}
          >
            <p className={cn(
              "text-[10px] font-black uppercase tracking-[0.22em]",
              index === 0 ? "text-amber-700 dark:text-amber-200" : "text-slate-400 dark:text-stone-500",
            )}>
              Step {index + 1}
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-stone-300">{step}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

function CanvasTabStrip({
  activeTab,
  onSelectTab,
}: {
  activeTab: SafetyWorkspaceTab
  onSelectTab: (tab: SafetyWorkspaceTab) => void
}) {
  const tabs: Array<{ tab: SafetyWorkspaceTab; label: string }> = [
    { tab: "discovery", label: "Discovery" },
    { tab: "review", label: "Review & Validate" },
    { tab: "reports", label: "Reports" },
  ]

  return (
    <nav aria-label="Safety workspace tabs" className="flex flex-wrap items-center gap-2">
      {tabs.map((item) => {
        const isActive = item.tab === activeTab
        return (
          <button
            key={item.tab}
            type="button"
            onClick={() => onSelectTab(item.tab)}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "rounded-full border px-4 py-2 text-[11px] font-black uppercase tracking-[0.18em] transition",
              isActive
                ? "border-sky-500 bg-sky-500 text-white shadow-[0_20px_50px_-24px_rgba(14,165,233,0.45)]"
                : "border-white/70 bg-white/70 text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-white/10 dark:bg-white/[0.04] dark:text-stone-300",
            )}
          >
            {item.label}
          </button>
        )
      })}
    </nav>
  )
}

function SafetyCanvasHero({
  activeTab,
  onSelectTab,
  activeWatchlistCount,
  openCount,
  candidateCount,
  reportReadyCount,
  onOpenCommandBar,
}: {
  activeTab: SafetyWorkspaceTab
  onSelectTab: (tab: SafetyWorkspaceTab) => void
  activeWatchlistCount: number
  openCount: number
  candidateCount: number
  reportReadyCount: number
  onOpenCommandBar: () => void
}) {
  const heroContent =
    activeTab === "discovery"
      ? {
          eyebrow: "Intent-driven safety canvas",
          title: "Start with a question. Let the workspace reveal only what the review needs next.",
          description:
            "Discovery stays quiet until you ask for a scan, a cohort, or a signal. Once you focus a candidate, the evidence rail appears and follows your train of thought across tabs.",
          commandLabel: "Command canvas",
          commandDetail:
            "Use the Safety Agent as the primary entry point. The grid below adapts to the query instead of forcing every control on screen up front.",
          actionLabel: "Open command bar",
          promptExample: "Analyze the latest 50 spontaneous reports for hepatotoxicity associated with Drug X",
          footerNote: "Jump to the Safety Agent prompt and let the workspace fan out around the active question.",
          suggestions: [
            "Analyze the latest FAERS import for hepatotoxicity tied to Cortegra.",
            "Show only candidates with strong disproportionality and literature support.",
            "Draft a regulatory-ready summary for signals already moved into review.",
          ],
          metrics: [
            { label: "Watched", value: String(activeWatchlistCount), tone: "sky" as const },
            { label: "Fresh candidates", value: String(candidateCount), tone: "amber" as const },
            { label: "Report ready", value: String(reportReadyCount), tone: "emerald" as const },
          ],
        }
      : activeTab === "review"
        ? {
            eyebrow: "Review canvas",
            title: "Triage the queue first. Open evidence only when a signal earns deeper review.",
            description:
              "Review keeps the candidate queue in view while the evidence rail stays contextual. Assignment, state changes, and evidence work stay anchored on the selected signal instead of scattering across dashboard cards.",
            commandLabel: "Review stance",
            commandDetail:
              "Use the queue as the primary surface. Filters narrow the worklist, and selecting a signal opens the supporting evidence rail without hiding the surrounding candidates.",
            actionLabel: "Focus review queue",
            promptExample: "Prioritize the current queue by assignment status, import freshness, and evidence strength",
            footerNote: "Stay anchored on the queue. Selection should add context, not replace the worklist.",
            suggestions: [
              "Show only unassigned critical candidates refreshed by the last import.",
              "Keep the queue visible while I review the highest-priority Cortegra signal.",
              "Prepare a concise reviewer handoff for anything already in active review.",
            ],
            metrics: [
              { label: "Open review", value: String(openCount), tone: "sky" as const },
              { label: "Candidates", value: String(candidateCount), tone: "amber" as const },
              { label: "Report ready", value: String(reportReadyCount), tone: "emerald" as const },
            ],
          }
        : {
            eyebrow: "Narrative canvas",
            title: "Draft the narrative last. Keep citations, rationale, and export actions in one place.",
            description:
              "Reports is the final-mile surface. It should stay calm until a signal is selected, then keep the draft, reviewer rationale, and export actions anchored to that single piece of work.",
            commandLabel: "Narrative stance",
            commandDetail:
              "Use Reports after triage, not before it. The selected signal holds the drafting context while the side rail preserves evidence, audit traceability, and final export actions.",
            actionLabel: "Focus narrative draft",
            promptExample: "Prepare a reviewer-ready narrative for the selected Cortegra signal with visible citations and export options",
            footerNote: "Treat Reports as the final pass. If a signal is not ready to write, go back to queue and evidence work first.",
            suggestions: [
              "Draft a reviewer-ready summary for the selected signal and keep citations visible.",
              "Check whether the current rationale is strong enough for export.",
              "Generate the final PDF only after the evidence rail feels complete.",
            ],
            metrics: [
              { label: "Ready signals", value: String(reportReadyCount), tone: "emerald" as const },
              { label: "Open review", value: String(openCount), tone: "sky" as const },
              { label: "Candidates", value: String(candidateCount), tone: "amber" as const },
            ],
          }

  return (
    <section className="rounded-[32px] border border-border/60 bg-card/95 px-6 py-6 shadow-[0_40px_120px_-56px_rgba(15,23,42,0.18)] backdrop-blur-xl dark:bg-card/90">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <CanvasTabStrip activeTab={activeTab} onSelectTab={onSelectTab} />
        <div className="flex flex-wrap items-center gap-2 text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground">
          {heroContent.metrics.map((metric) => (
            <CanvasMetricPill key={metric.label} label={metric.label} value={metric.value} tone={metric.tone} />
          ))}
        </div>
      </div>

      <div className="mt-8 max-w-4xl">
        <p className="text-[11px] font-black uppercase tracking-[0.28em] text-primary">
          {heroContent.eyebrow}
        </p>
        <h1 className="mt-4 max-w-3xl font-serif text-[2.6rem] leading-[1.04] text-foreground">
          {heroContent.title}
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
          {heroContent.description}
        </p>
      </div>

      <div className="mt-8 rounded-[28px] border border-border/60 bg-background p-5 shadow-[0_24px_70px_-40px_rgba(15,23,42,0.14)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-muted-foreground">
              {heroContent.commandLabel}
            </p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {heroContent.commandDetail}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenCommandBar}
            className="rounded-full border border-primary bg-primary px-4 py-2 text-[11px] font-black uppercase tracking-[0.18em] text-primary-foreground transition hover:opacity-90"
          >
            {heroContent.actionLabel}
          </button>
        </div>

        <div className="mt-4 rounded-[22px] border border-border/60 bg-muted/30 px-5 py-4 text-sm text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
          <span className="text-primary">&gt;</span> {heroContent.promptExample}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {heroContent.suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={onOpenCommandBar}
              className="rounded-full border border-border/60 bg-card px-3 py-2 text-left text-xs leading-5 text-muted-foreground transition hover:border-primary/30 hover:text-foreground"
            >
              {suggestion}
            </button>
          ))}
        </div>

        <p className="mt-4 text-[11px] text-muted-foreground">{heroContent.footerNote}</p>
      </div>
    </section>
  )
}

function CanvasMetricPill({
  label,
  value,
  tone,
}: {
  label: string
  value: string
  tone: "sky" | "amber" | "emerald"
}) {
  const toneClass = {
    sky: "border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-400/20 dark:bg-sky-500/10 dark:text-sky-200",
    amber: "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-400/20 dark:bg-amber-500/10 dark:text-amber-200",
    emerald: "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-400/20 dark:bg-emerald-500/10 dark:text-emerald-200",
  }[tone]

  return (
    <span className={cn("inline-flex items-center gap-2 rounded-full border px-3 py-1.5", toneClass)}>
      <span className="text-[9px] font-black uppercase tracking-[0.18em]">{label}</span>
      <span className="text-[11px] font-black tracking-tight">{value}</span>
    </span>
  )
}