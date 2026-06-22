"use client"

import { useCallback, useMemo, useState } from "react"

import {
  type SafetySignalApiRecord,
  appendTimelineEntry,
  fromApi,
} from "@/lib/safety/display-adapters"

import { type SafetyAgentCaseEvent } from "../agent/SafetyAgentPanel"
import { type SafetyAgentState } from "../agent/agent-state"
import { type SafetyVisibleChatMessage } from "../agent/SafetyCommandBar"
import {
  type AmbientCaseEntry,
  buildAmbientCaseChatEntry,
  buildAmbientCaseEntry,
  buildAmbientCaseEventEntry,
  hydrateAmbientCaseEntry,
  resolveAmbientCaseEventParentEntryId,
  resolveAmbientCaseParentEntryId,
} from "../transcript/ambient-case-helpers"
import {
  type SafetyBranchArtifactDisplay,
  type SafetySignalDisplay,
} from "../types"

interface QueuedSafetyCommand {
  id: string
  label: string
  prompt: string
}

type ReviewerUser = { id?: string } | null

interface UseAmbientCaseTimelineArgs {
  agentState: SafetyAgentState
  selectedSignal: SafetySignalDisplay | undefined
  openReview: (signalId?: string) => void
  setRightPanelMode: (mode: "detail" | "agent") => void
  updateSignal: (signalId: string, updater: (signal: SafetySignalDisplay) => SafetySignalDisplay) => void
  user: ReviewerUser
}

function scrollToCommandBar() {
  if (typeof window === "undefined") {
    return
  }

  const commandBar = window.document.getElementById("safety-command-bar")
  if (typeof commandBar?.scrollIntoView !== "function") {
    return
  }

  commandBar.scrollIntoView({
    behavior: "smooth",
    block: "end",
  })
}

export function useAmbientCaseTimeline({
  agentState,
  selectedSignal,
  openReview,
  setRightPanelMode,
  updateSignal,
  user,
}: UseAmbientCaseTimelineArgs) {
  const [queuedCommand, setQueuedCommand] = useState<QueuedSafetyCommand | null>(null)
  const [activeCasePrompt, setActiveCasePrompt] = useState<string | null>(null)
  const [ambientCaseEntries, setAmbientCaseEntries] = useState<AmbientCaseEntry[]>([])

  const visibleAmbientCaseEntries = useMemo(() => {
    const hydratedEntries = ambientCaseEntries.map((entry, index) =>
      index === ambientCaseEntries.length - 1 ? hydrateAmbientCaseEntry(entry, agentState) : entry,
    )
    const indexById = new Map(hydratedEntries.map((entry, index) => [entry.id, index]))

    return hydratedEntries.map((entry, index) => {
      if (!entry.parentEntryId) {
        const rootOrdinal = hydratedEntries
          .slice(0, index + 1)
          .filter((candidate) => !candidate.parentEntryId).length
        return {
          ...entry,
          transcriptHeaderLabel: `Analysis ${rootOrdinal}`,
        }
      }

      let threadDepth = 1
      let ancestorId = entry.parentEntryId
      while (ancestorId) {
        const ancestorIndex = indexById.get(ancestorId)
        if (ancestorIndex === undefined) {
          break
        }

        const parentEntry = hydratedEntries[ancestorIndex]
        if (!parentEntry.parentEntryId) {
          break
        }

        threadDepth += 1
        ancestorId = parentEntry.parentEntryId
      }

      const parentIndex = indexById.get(entry.parentEntryId)
      const replyOrdinal = hydratedEntries
        .slice(0, index + 1)
        .filter((candidate) => Boolean(candidate.parentEntryId)).length
      return {
        ...entry,
        threadDepth,
        transcriptHeaderLabel: `Reply ${replyOrdinal}`,
        threadReplyLabel: parentIndex !== undefined ? `Reply to Analysis ${parentIndex + 1}` : "Reply thread",
      }
    })
  }, [agentState, ambientCaseEntries])

  const transcriptRootCount = visibleAmbientCaseEntries.filter((entry) => !entry.parentEntryId).length
  const transcriptReplyCount = visibleAmbientCaseEntries.length - transcriptRootCount

  const launchFollowUpBranch = useCallback((branch: { label: string; prompt: string }) => {
    setQueuedCommand({
      id: `branch-${Date.now()}`,
      label: branch.label,
      prompt: branch.prompt,
    })
    scrollToCommandBar()
  }, [])

  const launchDiscoveryCase = useCallback(
    (query: string) => {
      setActiveCasePrompt(query)
      setAmbientCaseEntries([buildAmbientCaseEntry("Initial synthesis", query)])
      setRightPanelMode("agent")
      setQueuedCommand({
        id: `discovery-${Date.now()}`,
        label: "Discovery research",
        prompt: query,
      })
      openReview()

      if (typeof window !== "undefined") {
        window.requestAnimationFrame(() => {
          scrollToCommandBar()
        })
      }
    },
    [openReview, setRightPanelMode],
  )

  const launchAmbientCaseFollowUp = useCallback(
    (branch: { label: string; prompt: string }) => {
      setActiveCasePrompt(branch.prompt)
      setAmbientCaseEntries((current) => {
        const parentEntryId = current.length > 0 ? current[current.length - 1]?.id : undefined
        return [...current, buildAmbientCaseEntry(branch.label, branch.prompt, parentEntryId)]
      })
      setRightPanelMode("agent")
      launchFollowUpBranch(branch)
    },
    [launchFollowUpBranch, setRightPanelMode],
  )

  const recordAmbientCaseEvent = useCallback(
    (event: SafetyAgentCaseEvent) => {
      if (!activeCasePrompt) {
        return
      }

      setAmbientCaseEntries((current) => {
        if (current.some((entry) => entry.id === event.id)) {
          return current
        }

        const parentEntryId = resolveAmbientCaseEventParentEntryId(current)

        return [...current, buildAmbientCaseEventEntry(event, parentEntryId)]
      })
    },
    [activeCasePrompt],
  )

  const recordAmbientCaseMessage = useCallback(
    (message: SafetyVisibleChatMessage) => {
      if (!activeCasePrompt) {
        return
      }

      setAmbientCaseEntries((current) => {
        const parentEntryId = resolveAmbientCaseParentEntryId(current, message.parentMessageId)

        if (message.role === "user") {
          const matchingEntryIndex = current.findIndex((entry) => entry.prompt.trim() === message.content.trim())
          if (matchingEntryIndex !== -1) {
            const matchingEntry = current[matchingEntryIndex]
            if (matchingEntry.sourceMessageIds.includes(message.id)) {
              return current
            }

            const nextEntries = [...current]
            nextEntries[matchingEntryIndex] = {
              ...matchingEntry,
              sourceMessageIds: [...matchingEntry.sourceMessageIds, message.id],
            }
            return nextEntries
          }
        }

        const entryId = `chat-${message.role}-${message.id}`
        if (current.some((entry) => entry.id === entryId)) {
          return current
        }

        return [...current, buildAmbientCaseChatEntry(message, parentEntryId)]
      })
    },
    [activeCasePrompt],
  )

  const saveBranchArtifact = useCallback(
    async (signalId: string, artifact: SafetyBranchArtifactDisplay, timelineNote: string) => {
      const response = await fetch(`/api/safety/signals/${signalId}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ branchArtifact: artifact }),
      })

      if (!response.ok) {
        return false
      }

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
          timeline: appendTimelineEntry(currentSignal, "Branch artifact saved", timelineNote, user?.id ?? "pv-reviewer-1"),
          lastExportArtifact: currentSignal.lastExportArtifact,
        }
      })

      return true
    },
    [updateSignal, user?.id],
  )

  const launchAndPersistFollowUpBranch = useCallback(
    async (branch: {
      label: string
      prompt: string
      artifact: SafetyBranchArtifactDisplay
    }) => {
      if (!selectedSignal) {
        return
      }

      await saveBranchArtifact(
        selectedSignal.id,
        branch.artifact,
        `Saved ${branch.artifact.label.toLowerCase()} to the active report workspace.`,
      )

      launchFollowUpBranch(branch)
    },
    [launchFollowUpBranch, saveBranchArtifact, selectedSignal],
  )

  const updateBranchArtifactDecision = useCallback(
    async (
      artifact: SafetyBranchArtifactDisplay,
      reviewerDecision: "accepted" | "rejected" | "needs_review",
    ) => {
      if (!selectedSignal) {
        return
      }

      await saveBranchArtifact(
        selectedSignal.id,
        {
          ...artifact,
          reviewerDecision,
        },
        `Marked ${artifact.label.toLowerCase()} as ${reviewerDecision.replace("_", " ")} in the evidence rail.`,
      )
    },
    [saveBranchArtifact, selectedSignal],
  )

  const reuseBranchArtifact = useCallback(
    (artifact: SafetyBranchArtifactDisplay) => {
      launchFollowUpBranch({
        label: artifact.label,
        prompt: `${artifact.summary} Reuse this saved artifact in the active workflow. Context: ${artifact.rows
          .map((row) => `${row.label}: ${row.value}`)
          .join("; ")}.`,
      })
    },
    [launchFollowUpBranch],
  )

  const clearQueuedCommand = useCallback(() => setQueuedCommand(null), [])

  const resetAmbientCase = useCallback(() => {
    setActiveCasePrompt(null)
    setAmbientCaseEntries([])
    setRightPanelMode("detail")
  }, [setRightPanelMode])

  return {
    queuedCommand,
    clearQueuedCommand,
    activeCasePrompt,
    ambientCaseEntries,
    visibleAmbientCaseEntries,
    transcriptRootCount,
    transcriptReplyCount,
    launchDiscoveryCase,
    launchAmbientCaseFollowUp,
    launchFollowUpBranch,
    recordAmbientCaseEvent,
    recordAmbientCaseMessage,
    saveBranchArtifact,
    launchAndPersistFollowUpBranch,
    updateBranchArtifactDecision,
    reuseBranchArtifact,
    resetAmbientCase,
  }
}

export type { QueuedSafetyCommand }
