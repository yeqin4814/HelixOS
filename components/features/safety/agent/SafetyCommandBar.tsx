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
}

const QUICK_ACTIONS: {
  id: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  prompt: (tab: SafetyWorkspaceTab, signalLabel?: string) => string
  tab?: SafetyWorkspaceTab
}[] = [
  {
    id: "search-literature",
    label: "Search literature",
    icon: Search,
    prompt: (_, label) =>
      `Search PubMed and PMC for pharmacovigilance evidence${label ? ` related to ${label}` : ""}.`,
  },
  {
    id: "screen-papers",
    label: "Screen papers",
    icon: Beaker,
    prompt: (_, label) =>
      `Screen the linked literature items for clinical relevance${label ? ` for ${label}` : ""}. Recommend include or exclude with supporting quotes.`,
  },
  {
    id: "extract-evidence",
    label: "Extract evidence",
    icon: Layers,
    prompt: (_, label) =>
      `Extract structured evidence data${label ? ` from papers linked to ${label}` : ""}: study design, population, finding, and confidence level for each item.`,
  },
  {
    id: "generate-assessment",
    label: "Generate assessment",
    icon: Sparkles,
    prompt: (_, label) =>
      `Generate a citation-backed AI assessment draft${label ? ` for ${label}` : ""}. Mark every claim with sentence-level evidence references.`,
    tab: "review",
  },
  {
    id: "draft-narrative",
    label: "Draft narrative",
    icon: FilePen,
    prompt: (_, label) =>
      `Draft a CIOMS-format report narrative${label ? ` for ${label}` : ""} with reviewer checkpoints and citation coverage.`,
    tab: "reports",
  },
  {
    id: "find-comparators",
    label: "Find comparators",
    icon: BookOpen,
    prompt: (_, label) =>
      `Find comparable signals in the portfolio that share${label ? ` a profile with ${label}` : " similar detection patterns"} to inform review priority.`,
  },
]

export function SafetyCommandBar({ activeTab, signalId, signalLabel }: SafetyCommandBarProps) {
  const [input, setInput] = useState("")
  const [lastCommand, setLastCommand] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const { agent } = useAgent({ agentId: "safety-agent" })
  const agentState = agent.state as Record<string, unknown> | null
  const { appendMessage } = useCopilotChat()

  const submit = (prompt: string) => {
    const trimmed = prompt.trim()
    if (!trimmed || agent.isRunning) return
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

  const agentStep = agentState?.step as string | undefined
  const agentProgress = agentState?.progress as string | undefined

  // Focus input when agent stops running
  useEffect(() => {
    if (!agent.isRunning) {
      inputRef.current?.focus()
    }
  }, [agent.isRunning])

  return (
    <div className="sticky bottom-0 z-20 pb-4">
      <div className="rounded-[28px] border border-slate-200 bg-white/92 p-3 shadow-[0_-24px_80px_-16px_rgba(148,163,184,0.28)] backdrop-blur-2xl dark:border-white/10 dark:bg-stone-950/92 dark:shadow-[0_-24px_80px_-16px_rgba(0,0,0,0.85)]">

        {/* Quick action pills — Elicit-style workflow launchers */}
        <div className="mb-2.5 flex flex-wrap gap-1.5">
          {visibleActions.map((action) => (
            <button
              key={action.id}
              type="button"
              disabled={agent.isRunning}
              onClick={() => submit(action.prompt(activeTab, signalLabel))}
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
