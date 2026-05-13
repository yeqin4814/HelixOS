"use client"

/**
 * SafetyCommandBar — Elicit-inspired bottom agent command surface.
 *
 * Design inspiration: Elicit's research question input that drives all downstream
 * agent workflows. Instead of a floating chat sidebar, the command bar is the
 * primary agent interaction surface — anchored at the bottom, always visible.
 *
 * CopilotKit hooks:
 *   useAgent("safety-agent")    — reads isRunning state and agent state
 *   useCopilotChat()            — appendMessage() to send a user message
 */

import { useState, useRef, useEffect } from "react"
import {
  ArrowUp,
  Beaker,
  BookOpen,
  FilePen,
  Layers,
  Search,
  Sparkles,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useCopilotChat } from "@copilotkit/react-core"
import { useAgent } from "@copilotkit/react-core/v2"
import { TextMessage, MessageRole } from "@copilotkit/runtime-client-gql"

import { type SafetyWorkspaceTab } from "../layout/use-safety-workspace-state"

interface SafetyCommandBarProps {
  activeTab: SafetyWorkspaceTab
  signalId?: string
  signalLabel?: string
  onVisibleMessage?: (message: SafetyVisibleChatMessage) => void
  queuedCommand?: {
    id: string
    label: string
    prompt: string
  } | null
  onQueuedCommandHandled?: () => void
}

export interface SafetyVisibleChatMessage {
  id: string
  role: "user" | "assistant"
  content: string
  parentMessageId?: string
}

function normalizeVisibleMessage(message: unknown, index: number): SafetyVisibleChatMessage | null {
  if (!message || typeof message !== "object") {
    return null
  }

  const raw = message as { id?: unknown; role?: unknown; content?: unknown; parentMessageId?: unknown }
  const role = typeof raw.role === "string" ? raw.role.trim().toLowerCase() : ""
  const content = typeof raw.content === "string" ? raw.content.trim() : ""
  const parentMessageId = typeof raw.parentMessageId === "string" && raw.parentMessageId.trim().length > 0
    ? raw.parentMessageId.trim()
    : undefined

  if ((role !== "user" && role !== "assistant") || !content) {
    return null
  }

  const id = typeof raw.id === "string" && raw.id.trim().length > 0
    ? raw.id.trim()
    : `${role}-${index}-${content.slice(0, 60)}`

  return {
    id,
    role,
    content,
    parentMessageId,
  }
}

interface ClarificationOption {
  id: string
  label: string
  prompt: string
}

const QUICK_ACTIONS: {
  id: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  prompt: (tab: SafetyWorkspaceTab, signalLabel?: string) => string
  tab?: SafetyWorkspaceTab
  requiresSignal?: boolean
  clarificationQuestion?: string
  clarificationOptions?: (tab: SafetyWorkspaceTab) => ClarificationOption[]
}[] = [
  {
    id: "search-literature",
    label: "Search literature",
    icon: Search,
    prompt: (_, label) =>
      `Search PubMed and PMC for pharmacovigilance evidence${label ? ` related to ${label}` : ""}.`,
    clarificationQuestion: "What should the agent search first?",
    clarificationOptions: () => [
      {
        id: "latest-critical-candidates",
        label: "Latest critical candidates",
        prompt:
          "Search PubMed and PMC for pharmacovigilance evidence tied to the latest critical candidates in the review queue. Return the strongest product-event pairs first.",
      },
      {
        id: "recent-import-window",
        label: "Most recent import",
        prompt:
          "Search PubMed and PMC for evidence that could change priority for candidates refreshed by the most recent FAERS import.",
      },
      {
        id: "portfolio-patterns",
        label: "Portfolio patterns",
        prompt:
          "Search PubMed and PMC for pharmacovigilance patterns that recur across the active portfolio and surface clusters worth triaging next.",
      },
    ],
  },
  {
    id: "screen-papers",
    label: "Screen papers",
    icon: Beaker,
    prompt: (_, label) =>
      `Screen the linked literature items for clinical relevance${label ? ` for ${label}` : ""}. Recommend include or exclude with supporting quotes.`,
    requiresSignal: true,
  },
  {
    id: "extract-evidence",
    label: "Extract evidence",
    icon: Layers,
    prompt: (_, label) =>
      `Extract structured evidence data${label ? ` from papers linked to ${label}` : ""}: study design, population, finding, and confidence level for each item.`,
    requiresSignal: true,
  },
  {
    id: "generate-assessment",
    label: "Generate assessment",
    icon: Sparkles,
    prompt: (_, label) =>
      `Generate a citation-backed AI assessment draft${label ? ` for ${label}` : ""}. Mark every claim with sentence-level evidence references.`,
    tab: "review",
    requiresSignal: true,
  },
  {
    id: "draft-narrative",
    label: "Draft narrative",
    icon: FilePen,
    prompt: (_, label) =>
      `Draft a CIOMS-format report narrative${label ? ` for ${label}` : ""} with reviewer checkpoints and citation coverage.`,
    tab: "reports",
    requiresSignal: true,
  },
  {
    id: "find-comparators",
    label: "Find comparators",
    icon: BookOpen,
    prompt: (_, label) =>
      `Find comparable signals in the portfolio that share${label ? ` a profile with ${label}` : " similar detection patterns"} to inform review priority.`,
    clarificationQuestion: "Which comparator pass should the agent run?",
    clarificationOptions: () => [
      {
        id: "event-cluster",
        label: "Match adverse event clusters",
        prompt:
          "Find portfolio comparators that share adverse event clusters and rank them by likely impact on review priority.",
      },
      {
        id: "drug-family",
        label: "Match product families",
        prompt:
          "Find portfolio comparators within the same product families and summarize the strongest shared safety patterns.",
      },
      {
        id: "detection-patterns",
        label: "Match detection patterns",
        prompt:
          "Find portfolio comparators with similar disproportionality and evidence patterns, then explain which should be reviewed together.",
      },
    ],
  },
]

interface PendingClarification {
  actionId: string
  label: string
  question: string
  options: ClarificationOption[]
  guidance?: string
}

export function SafetyCommandBar({
  activeTab,
  signalId,
  signalLabel,
  onVisibleMessage,
  queuedCommand,
  onQueuedCommandHandled,
}: SafetyCommandBarProps) {
  const [input, setInput] = useState("")
  const [lastCommand, setLastCommand] = useState<string | null>(null)
  const [pendingClarification, setPendingClarification] = useState<PendingClarification | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const seenVisibleMessageIds = useRef<Set<string>>(new Set())

  const { agent } = useAgent({ agentId: "safety-agent" })
  const agentState = agent.state as Record<string, unknown> | null
  const { appendMessage, visibleMessages } = useCopilotChat()

  const submit = (prompt: string) => {
    const trimmed = prompt.trim()
    if (!trimmed || agent.isRunning) return
    setPendingClarification(null)
    setLastCommand(trimmed)
    void appendMessage(
      new TextMessage({
        role: MessageRole.User,
        content: trimmed,
      }),
    )
    setInput("")
  }

  const visibleActions = QUICK_ACTIONS.filter(
    (action) => !action.tab || action.tab === activeTab,
  )

  const launchAction = (actionId: string) => {
    const action = visibleActions.find((candidate) => candidate.id === actionId)
    if (!action || agent.isRunning) return

    if (!signalId && action.requiresSignal) {
      setPendingClarification({
        actionId: action.id,
        label: action.label,
        question: `What signal should this ${action.label.toLowerCase()} run target?`,
        options: [],
        guidance: "Select a signal from the queue or evidence rail first so the workflow stays reviewer-scoped.",
      })
      return
    }

    if (!signalId && action.clarificationQuestion && action.clarificationOptions) {
      setPendingClarification({
        actionId: action.id,
        label: action.label,
        question: action.clarificationQuestion,
        options: action.clarificationOptions(activeTab),
      })
      return
    }

    submit(action.prompt(activeTab, signalLabel))
  }

  const agentStep = agentState?.step as string | undefined
  const agentProgress = agentState?.progress as string | undefined

  // Focus input when agent stops running
  useEffect(() => {
    if (!agent.isRunning) {
      inputRef.current?.focus()
    }
  }, [agent.isRunning])

  useEffect(() => {
    if (!queuedCommand || agent.isRunning) {
      return
    }

    submit(queuedCommand.prompt)
    onQueuedCommandHandled?.()
  }, [agent.isRunning, onQueuedCommandHandled, queuedCommand])

  useEffect(() => {
    if (!onVisibleMessage || !Array.isArray(visibleMessages)) {
      return
    }

    for (const [index, message] of visibleMessages.entries()) {
      const normalizedMessage = normalizeVisibleMessage(message, index)
      if (!normalizedMessage || seenVisibleMessageIds.current.has(normalizedMessage.id)) {
        continue
      }

      seenVisibleMessageIds.current.add(normalizedMessage.id)
      onVisibleMessage(normalizedMessage)
    }
  }, [onVisibleMessage, visibleMessages])

  return (
    <div className="sticky bottom-0 z-20 pb-4">
      <div className="rounded-[28px] border border-slate-200 bg-white/92 p-3 shadow-[0_-24px_80px_-16px_rgba(148,163,184,0.28)] backdrop-blur-2xl dark:border-white/10 dark:bg-stone-950/92 dark:shadow-[0_-24px_80px_-16px_rgba(0,0,0,0.85)]">

        {pendingClarification && (
          <div className="mb-3 rounded-[22px] border border-amber-300 bg-amber-50/90 p-3.5 dark:border-amber-400/20 dark:bg-amber-500/10">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.22em] text-amber-700 dark:text-amber-300">
                  Clarification checkpoint
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-stone-100">
                  {pendingClarification.question}
                </p>
                {pendingClarification.guidance && (
                  <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-stone-400">
                    {pendingClarification.guidance}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setPendingClarification(null)}
                className="rounded-full border border-amber-300 bg-white px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.18em] text-amber-700 transition hover:bg-amber-100 dark:border-amber-400/25 dark:bg-white/[0.04] dark:text-amber-200 dark:hover:bg-amber-500/16"
              >
                Dismiss
              </button>
            </div>
            {pendingClarification.options.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {pendingClarification.options.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => submit(option.prompt)}
                    className="rounded-full border border-amber-300 bg-white px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-amber-700 transition hover:bg-amber-100 dark:border-amber-400/25 dark:bg-white/[0.04] dark:text-amber-200 dark:hover:bg-amber-500/16"
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Quick action pills — Elicit-style workflow launchers */}
        <div className="mb-2.5 flex flex-wrap gap-1.5">
          {visibleActions.map((action) => (
            <button
              key={action.id}
              type="button"
              disabled={agent.isRunning}
              onClick={() => launchAction(action.id)}
              className={cn(
                "flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.18em] text-slate-700 transition dark:border-white/10 dark:bg-white/[0.04] dark:text-stone-300",
                agent.isRunning
                  ? "cursor-not-allowed opacity-30"
                  : "hover:border-slate-300 hover:bg-white active:scale-[0.98] dark:hover:border-white/20 dark:hover:bg-white/[0.08]",
              )}
            >
              <action.icon className="h-3 w-3 shrink-0" />
              {action.label}
            </button>
          ))}
        </div>

        {/* Input row */}
        <div className="flex items-center gap-3 rounded-[20px] border border-slate-200 bg-slate-50/90 px-4 py-2.5 dark:border-white/8 dark:bg-stone-950/60">
          <div className="flex items-center gap-1.5 shrink-0">
            <Sparkles className="h-3.5 w-3.5 text-amber-400/70" />
            <span className="text-[9px] font-black uppercase tracking-[0.24em] text-slate-500 dark:text-stone-600">
              Agent
            </span>
          </div>

          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && submit(input)}
            disabled={agent.isRunning}
            placeholder={
              agent.isRunning
                ? "Agent working…"
                : signalLabel
                  ? `Ask about ${signalLabel}…`
                  : `What do you need to know about this signal?`
            }
            className={cn(
              "flex-1 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400 dark:text-stone-200 dark:placeholder:text-stone-600",
              agent.isRunning && "cursor-not-allowed opacity-50",
            )}
          />

          <button
            type="button"
            onClick={() => submit(input)}
            disabled={agent.isRunning || !input.trim()}
            aria-label="Submit agent command"
            className={cn(
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition",
              agent.isRunning || !input.trim()
                ? "cursor-not-allowed border-slate-200 bg-white opacity-30 dark:border-white/8 dark:bg-white/[0.03]"
                : "border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-300 dark:hover:bg-amber-500/25",
            )}
          >
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Agent status bar — visible when running or after last command */}
        {(agent.isRunning || lastCommand) && (
          <div className="mt-2 flex items-center gap-2.5 rounded-[14px] px-2 py-1">
            {agent.isRunning ? (
              <>
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-500" />
                </span>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-700 dark:text-amber-300">
                  {agentStep ?? agentProgress ?? "Processing"}
                </p>
              </>
            ) : lastCommand ? (
              <>
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                <p className="truncate text-[10px] font-black uppercase tracking-[0.18em] text-slate-500 dark:text-stone-500">
                  Last: {lastCommand.slice(0, 60)}{lastCommand.length > 60 ? "…" : ""}
                </p>
              </>
            ) : null}
          </div>
        )}
      </div>
    </div>
  )
}
