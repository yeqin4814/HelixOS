"use client"

import { useState } from "react"
import { useAgent } from "@copilotkit/react-core/v2"

import {
  type SafetySignalDisplay,
  type SafetyAiSummaryDraft,
  buildAiAssessmentStub,
} from "../types"
import { parseSafetyAgentState } from "./agent-state"
import { type SafetyWorkspaceTab } from "../layout/use-safety-workspace-state"

export interface SafetyAgentSuggestion {
  id: string
  title: string
  detail: string
  kind: "summary" | "evidence" | "draft" | "review" | "search" | "citations"
  citations?: SafetyAiSummaryDraft["citations"]
}

interface QuickAction {
  id: string
  label: string
  prompt: string
  kind: SafetyAgentSuggestion["kind"]
}

const QUICK_ACTIONS: Record<SafetyWorkspaceTab, QuickAction[]> = {
  discovery: [
    { id: "search-pubmed", label: "Search PubMed", prompt: "Search literature for supporting evidence tied to the active monitoring portfolio.", kind: "search" },
    { id: "rank-evidence", label: "Rank by relevance", prompt: "Prioritize the literature and signal candidates by likely clinical relevance.", kind: "evidence" },
    { id: "extract-findings", label: "Extract key findings", prompt: "Pull the key findings that materially change signal confidence.", kind: "summary" },
  ],
  review: [
    { id: "summarize-signal", label: "Summarize Signal", prompt: "Summarize the active signal and explain why it merits first-pass review.", kind: "summary" },
    { id: "find-evidence", label: "Find Supporting Evidence", prompt: "Find supporting evidence gaps and comparator signals for the active case cluster.", kind: "evidence" },
    { id: "draft-assessment", label: "Draft Assessment", prompt: "Draft a reviewer-safe assessment that cites only attached signal evidence.", kind: "draft" },
    { id: "flag-review", label: "Flag for Review", prompt: "Suggest what should be escalated or clarified before validation.", kind: "review" },
  ],
  reports: [
    { id: "draft-narrative", label: "Draft Narrative", prompt: "Draft a report-ready narrative for the active signal with reviewer checkpoints.", kind: "draft" },
    { id: "complete-citations", label: "Complete Citations", prompt: "Check whether the draft narrative has citation coverage for every substantive claim.", kind: "citations" },
    { id: "preview-format", label: "Preview CIOMS Format", prompt: "Outline how this narrative maps into a regulator-facing report format.", kind: "review" },
  ],
}

export function useSafetyAgent(activeTab: SafetyWorkspaceTab, activeSignal?: SafetySignalDisplay) {
  const [draftPrompt, setDraftPrompt] = useState("")
  
  // Connect to real CopilotKit agent instead of mock data
  const { agent } = useAgent({
    agentId: "safety-agent",
  })

  const quickActions = QUICK_ACTIONS[activeTab]
  
  // Derive ambient status from agent state
  const ambientStatus = (() => {
    if (agent.isRunning) {
      return `Agent analyzing ${activeTab} signals...`
    }
    // Fallback context-aware message
    if (activeSignal) {
      return `Ready to analyze: ${activeSignal.product} / ${activeSignal.event}`
    }
    return `Agent idle — awaiting ${activeTab} action`
  })()

  // Derive ambient insight from agent reasoning or signal context
  const ambientInsight = (() => {
    const agentState = parseSafetyAgentState(agent.state)
    if (agentState.insight) {
      return agentState.insight
    }
    if (!activeSignal) {
      return `No signal selected for ${activeTab} analysis`
    }
    return `${activeSignal.product} / ${activeSignal.event}: ${activeSignal.summary}`
  })()

  const createSuggestion = (action: QuickAction): SafetyAgentSuggestion => {
    const draft = activeSignal ? activeSignal.aiAssessment ?? buildAiAssessmentStub(activeSignal) : undefined

    if (!activeSignal) {
      return {
        id: action.id,
        title: action.label,
        detail: `${action.prompt} Ambient guidance only until a signal is selected.`,
        kind: action.kind,
        citations: draft?.citations,
      }
    }

    return {
      id: action.id,
      title: action.label,
      detail: `${action.prompt} Current focus: ${activeSignal.product} / ${activeSignal.event}. Triggered via agent tool call.`,
      kind: action.kind,
      citations: draft?.citations,
    }
  }

  const submitPrompt = (): SafetyAgentSuggestion | null => {
    const trimmedPrompt = draftPrompt.trim()
    if (!trimmedPrompt) {
      return null
    }

    // Emit prompt to agent through tool interface
    // This triggers a tool call in the agent backend
    void (agent as { emit?: (event: unknown) => void }).emit?.({
      type: "tool_call",
      toolName: "safety_freeform_analysis",
      args: {
        prompt: trimmedPrompt,
        signalId: activeSignal?.id,
        tab: activeTab,
      },
    })

    const suggestion: SafetyAgentSuggestion = {
      id: `freeform-${activeTab}-${Date.now()}`,
      title: "Free-form prompt",
      detail: activeSignal
        ? `${trimmedPrompt} Suggestion scoped to ${activeSignal.product} / ${activeSignal.event}.`
        : `${trimmedPrompt} Ambient workflow suggestion for the ${activeTab} tab.`,
      kind: "summary",
      citations: activeSignal?.aiAssessment?.citations,
    }

    setDraftPrompt("")
    return suggestion
  }

  return {
    ambientStatus,
    ambientInsight,
    draftPrompt,
    quickActions,
    setDraftPrompt,
    createSuggestion,
    submitPrompt,
    agent, // Export agent state for component to check streaming status
  }
}