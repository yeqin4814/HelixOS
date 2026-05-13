"use client"

import { useCallback, useState } from "react"

import {
  type SafetySignalApiRecord,
  appendTimelineEntry,
  fromApi,
  toLiteratureReviewItem,
  toTimelineAction,
} from "@/lib/safety/display-adapters"

import {
  type SafetyAiSummaryDraft,
  type SafetyExportArtifactDisplay,
  type SafetySignalDisplay,
} from "../types"

type ReviewerUser = { id?: string } | null

interface UseSafetySignalActionsArgs {
  signals: SafetySignalDisplay[]
  setSignals: React.Dispatch<React.SetStateAction<SafetySignalDisplay[]>>
  refreshSignals: () => Promise<SafetySignalDisplay[]>
  selectSignal: (signalId: string) => void
  user: ReviewerUser
}

export function useSafetySignalActions({
  signals,
  setSignals,
  refreshSignals,
  selectSignal,
  user,
}: UseSafetySignalActionsArgs) {
  const [literatureLoadingId, setLiteratureLoadingId] = useState<string | null>(null)
  const [draftLoadingId, setDraftLoadingId] = useState<string | null>(null)
  const [exportLoading, setExportLoading] = useState<{ signalId: string; format: "PDF" | "DOCX" } | null>(null)

  const updateSignal = useCallback(
    (signalId: string, updater: (signal: SafetySignalDisplay) => SafetySignalDisplay) => {
      setSignals((currentSignals) => currentSignals.map((signal) => (signal.id === signalId ? updater(signal) : signal)))
      selectSignal(signalId)
    },
    [selectSignal, setSignals],
  )

  const assignSignalToCurrentReviewer = useCallback(
    async (signalId: string) => {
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
    },
    [refreshSignals, selectSignal, updateSignal, user?.id],
  )

  const unassignSignal = useCallback(
    async (signalId: string) => {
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
    },
    [refreshSignals, selectSignal, updateSignal, user?.id],
  )

  const moveSignalToInReview = useCallback(
    async (signalId: string) => {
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
    },
    [refreshSignals, selectSignal, signals, updateSignal, user?.id],
  )

  const transitionSignalState = useCallback(
    async (signalId: string, toState: "monitor" | "confirmed" | "closed", rationale: string) => {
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
    },
    [refreshSignals, selectSignal, signals, updateSignal, user?.id],
  )

  const reviewLiterature = useCallback(
    (signalId: string, literatureId: string, status: "accepted" | "rejected") => {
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
    },
    [updateSignal],
  )

  const refreshLiterature = useCallback(
    async (signalId: string) => {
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
    },
    [updateSignal],
  )

  const generateAiDraft = useCallback(
    async (signalId: string) => {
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
    },
    [updateSignal],
  )

  const acceptAgentAssessment = useCallback(
    async (signalId: string, assessment: string) => {
      if (!assessment.trim()) {
        return
      }

      const signal = signals.find((entry) => entry.id === signalId)
      if (!signal) {
        return
      }

      const acceptedAssessment: SafetyAiSummaryDraft = {
        text: assessment.trim(),
        citations: signal.aiAssessment?.citations ?? [],
      }

      const response = await fetch(`/api/safety/signals/${signalId}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          acceptedAssessment,
        }),
      })

      if (!response.ok) return

      const payload = (await response.json()) as {
        signal?: SafetySignalApiRecord
      }

      updateSignal(signalId, (currentSignal) => {
        const hydratedSignal = payload.signal ? fromApi(payload.signal) : currentSignal
        return {
          ...currentSignal,
          ...hydratedSignal,
          literatureLinks: currentSignal.literatureLinks,
          evidence: currentSignal.evidence,
          timeline: appendTimelineEntry(currentSignal, "AI assessment accepted", "Reviewer accepted agent-authored assessment content into the active workspace.", user?.id ?? "pv-reviewer-1"),
          lastExportArtifact: currentSignal.lastExportArtifact,
        }
      })
    },
    [signals, updateSignal, user?.id],
  )

  const generateExport = useCallback(
    async (signalId: string, format: "PDF" | "DOCX") => {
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
    },
    [updateSignal],
  )

  return {
    literatureLoadingId,
    draftLoadingId,
    exportLoading,
    updateSignal,
    assignSignalToCurrentReviewer,
    unassignSignal,
    moveSignalToInReview,
    transitionSignalState,
    reviewLiterature,
    refreshLiterature,
    generateAiDraft,
    acceptAgentAssessment,
    generateExport,
  }
}
