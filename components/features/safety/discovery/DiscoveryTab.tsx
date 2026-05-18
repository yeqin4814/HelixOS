"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { ArrowUp, ChevronDown, Plus, Search } from "lucide-react"
import { cn } from "@/lib/utils"
import { classifyDiscoveryCommand, type DiscoveryCommandResult } from "@/lib/services/safety/discovery-command-service"

import { type SafetyScanReviewItem, type SafetySignalDisplay } from "../types"
import { DrugWatchlistPanel } from "./DrugWatchlistPanel"
import { WatchlistScanPanel } from "./WatchlistScanPanel"

interface MonitoredProduct {
  id: string
  name: string
  activeIngredient?: string
  status: string
}

interface DiscoveryTabProps {
  signals: SafetySignalDisplay[]
  activeSignalId?: string
  onSelectSignal: (signalId: string) => void
  onOpenSignalCase?: (signalId: string, fallbackZone?: "review" | "reports") => void
  onOpenZone?: (zone: "discovery" | "review" | "reports") => void
  onSubmitDiscoveryQuery?: (query: string) => void
  isPVAdmin?: boolean
  monitoredProducts?: MonitoredProduct[]
  canvasMode?: boolean
  /** Called after a successful scan to refresh signals */
  onScanComplete?: () => void
  /** Called after a product is added to refresh config */
  onProductAdded?: () => void
  onStageReviewItem?: (item: SafetyScanReviewItem) => void | Promise<void>
  /** Externally controlled launcher selection (URL-driven). When provided, overrides internal state. */
  selectedLauncher?: DiscoveryLauncherKey
  /** Notified when the user (or stage flow) changes launcher selection. */
  onLauncherChange?: (key: DiscoveryLauncherKey) => void
  /** Slot rendered when launcher is 'review' (e.g. ReviewValidateTab content). */
  reviewSlot?: React.ReactNode
}

interface DiscoveryIntentPreview {
  summary: string
  analyticalMethod: string
  sources: string[]
  targetProducts: Array<{ id: string; name: string; activeIngredient?: string }>
  suggestedPrompts: string[]
  suggestedIntents: Array<{ title: string; subtitle: string }>
  confidence: "high" | "medium"
}

interface RecentDiscoverySearch {
  query: string
  createdAt: string
}

export function DiscoveryTab({
  signals,
  activeSignalId,
  onSelectSignal,
  onOpenSignalCase,
  onOpenZone,
  onSubmitDiscoveryQuery,
  isPVAdmin = false,
  monitoredProducts = [],
  canvasMode = false,
  onScanComplete,
  onProductAdded,
  onStageReviewItem,
  selectedLauncher: controlledLauncher,
  onLauncherChange,
  reviewSlot,
}: DiscoveryTabProps) {
  const activeWatchlistCount = monitoredProducts.filter((product) => product.status === "active").length
  const [recentDiscoverySearches, setRecentDiscoverySearches] = useState<RecentDiscoverySearch[]>(() => loadRecentDiscoverySearches())
  const [internalLauncher, setInternalLauncher] = useState<DiscoveryLauncherKey>(controlledLauncher ?? "discovery")
  const selectedLauncher = controlledLauncher ?? internalLauncher
  const setSelectedLauncher = useCallback(
    (next: DiscoveryLauncherKey) => {
      setInternalLauncher(next)
      onLauncherChange?.(next)
    },
    [onLauncherChange],
  )
  const [draftPrompt, setDraftPrompt] = useState("")
  const [extendedThinking, setExtendedThinking] = useState(false)
  const [intentState, setIntentState] = useState<"idle" | "loading" | "ready" | "error">("idle")
  const [intentPreview, setIntentPreview] = useState<DiscoveryIntentPreview | null>(null)
  const [intentError, setIntentError] = useState<string | null>(null)
  const [commandResult, setCommandResult] = useState<DiscoveryCommandResult | null>(null)
  const [runState, setRunState] = useState<"idle" | "running" | "ready" | "error">("idle")
  const [ghostPromptIndex, setGhostPromptIndex] = useState(0)
  const [ghostPromptLength, setGhostPromptLength] = useState(0)
  const [ghostPromptPhase, setGhostPromptPhase] = useState<"typing" | "holding" | "deleting">("typing")
  const [faersDateFrom, setFaersDateFrom] = useState(() => defaultFaersWindow().dateFrom)
  const [faersDateTo, setFaersDateTo] = useState(() => defaultFaersWindow().dateTo)
  const [faersSeriousOnly, setFaersSeriousOnly] = useState(false)
  const [isRefineScopeOpen, setIsRefineScopeOpen] = useState(false)
  const [isOptionsOpen, setIsOptionsOpen] = useState(false)
  const [showSecondaryIntentActions, setShowSecondaryIntentActions] = useState(false)

  const priorityOrder: Record<string, number> = {
    critical: 0,
    high: 1,
    medium: 2,
    low: 3,
  }

  const topSignals = useMemo(() => {
    return [...signals]
      .sort((a, b) => (priorityOrder[a.priority] ?? 3) - (priorityOrder[b.priority] ?? 3))
      .slice(0, 4)
  }, [signals])
  const literatureSignals = [...signals]
    .sort((left, right) => right.literatureCount - left.literatureCount)
    .slice(0, 3)
  const recentSignals = useMemo(
    () => [...signals].sort((left, right) => sortSignalsByRecentActivity(left, right)).slice(0, 3),
    [signals],
  )

  const workflowCards: DiscoveryLauncherCard[] = [
    {
      key: "discovery",
      title: "Discovery",
      metric: `${activeWatchlistCount} active drug${activeWatchlistCount === 1 ? "" : "s"}`,
    },
    {
      key: "review",
      title: "Review",
      metric: `${signals.length} candidate${signals.length === 1 ? "" : "s"}`,
    },
    {
      key: "report",
      title: "Report",
      metric: sourcesLabel(signals.length, activeWatchlistCount),
    },
  ]

  const toolCards: DiscoveryLauncherCard[] = [
    {
      key: "find-papers",
      title: "Find papers",
      metric: `${literatureSignals.length} evidence pulse`,
    },
    {
      key: "chat-with-papers",
      title: "Chat with papers",
      metric: `${activeWatchlistCount} monitored`,
    },
    ...(signals.length === 0
      ? [
          {
            key: "extract-data" as const,
            title: "Extract data",
            metric: "0 candidates",
          },
        ]
      : []),
  ]

  const activeLauncher =
    workflowCards.find((card) => card.key === selectedLauncher) ??
    toolCards.find((card) => card.key === selectedLauncher) ??
    workflowCards[0]

  const startActionLabel =
    selectedLauncher === "discovery" || selectedLauncher === "review" || selectedLauncher === "report"
      ? "Send"
      : "Open"

  const discoveryGhostPrompts = useMemo(() => {
    if (selectedLauncher !== "discovery") {
      return []
    }

    const prompts = intentPreview?.suggestedPrompts?.filter(Boolean) ?? []
    if (prompts.length > 0) {
      return Array.from(new Set(prompts))
    }

    return defaultDiscoveryGhostPrompts(activeWatchlistCount)
  }, [activeWatchlistCount, intentPreview, selectedLauncher])

  const activeGhostPrompt = discoveryGhostPrompts[ghostPromptIndex] ?? launcherDraft("discovery", activeWatchlistCount)
  const visibleGhostPrompt = activeGhostPrompt.slice(0, ghostPromptLength)
  const hasTypedDiscoveryPrompt = selectedLauncher === "discovery" && draftPrompt.trim().length > 0
  const discoveryCommandKind = selectedLauncher === "discovery" ? classifyDiscoveryCommand(draftPrompt.trim()).kind : null
  const isDirectScanMode = selectedLauncher === "discovery" && discoveryCommandKind === "drug-research"
  const showOperationalPanels =
    selectedLauncher === "discovery" && (activeWatchlistCount > 0 || hasTypedDiscoveryPrompt || runState !== "idle" || Boolean(activeSignalId))
  const showSearchHistory =
    selectedLauncher === "discovery" &&
    activeWatchlistCount === 0 &&
    recentDiscoverySearches.length > 0 &&
    !hasTypedDiscoveryPrompt &&
    runState === "idle" &&
    !commandResult
  const interpretedIntentActions = intentPreview?.suggestedIntents.slice(0, 3) ?? []
  const primaryIntentAction = interpretedIntentActions[0]
  const secondaryIntentActions = interpretedIntentActions.slice(1)
  const intentActionLead = intentPreview ? formatIntentActionLead(intentPreview) : null
  const showDiscoveryScopeControls =
    selectedLauncher === "discovery" &&
    (isRefineScopeOpen || intentState !== "idle" || runState !== "idle" || Boolean(commandResult) || Boolean(intentError))
  const hideDiscoveryRecommendationCards =
    selectedLauncher === "discovery" &&
    (hasTypedDiscoveryPrompt || intentState !== "idle" || runState !== "idle" || Boolean(commandResult) || Boolean(intentError))

  const latestSignalForProduct = (productName: string, activeIngredient?: string) => {
    const normalizedName = productName.trim().toLowerCase()
    const normalizedIngredient = activeIngredient?.trim().toLowerCase()
    return [...signals]
      .filter((signal) => {
        const normalizedProduct = signal.product.trim().toLowerCase()
        return normalizedProduct === normalizedName || (normalizedIngredient ? normalizedProduct === normalizedIngredient : false)
      })
      .sort((left, right) => sortSignalsByRecentActivity(left, right))[0]
  }

  const executeDiscoveryCommand = (query: string) => {
    setRunState("running")
    setIntentError(null)
    setCommandResult(null)

    return fetch("/api/safety/discovery-command", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query }),
    })
      .then(async (response) => {
        if (!response.ok) {
          const payload = (await response.json().catch(() => ({}))) as { error?: string }
          throw new Error(
            formatDiscoveryComposerError(
              response.status,
              payload.error,
              `Failed to execute discovery command (${response.status})`,
              "run",
            ),
          )
        }

        return response.json() as Promise<{ result: DiscoveryCommandResult }>
      })
      .then((payload) => {
        let nextResult = payload.result

        if (payload.result.kind === "watchlist-review" && payload.result.product) {
          const latestSignal = latestSignalForProduct(payload.result.product.name, payload.result.product.activeIngredient)
          if (latestSignal) {
            nextResult = {
              ...payload.result,
              summary: latestSignal.summary,
              actions: [
                {
                  id: "review-zone",
                  title: "Open review zone",
                  detail: `Reviewing the latest signal for ${latestSignal.product} in the Review zone.`,
                },
              ],
            }
            setSelectedLauncher("review")
            onSelectSignal(latestSignal.id)
            onOpenZone?.("review")
          }
        }

        setCommandResult(nextResult)
        setRunState("ready")
        if (payload.result.kind === "watchlist-add") {
          onProductAdded?.()
        }
      })
      .catch((error) => {
        setRunState("error")
        setIntentError(error instanceof Error ? error.message : "Unexpected error executing discovery command.")
      })
  }

  const handleOpenSignalWorkflow = (signal: SafetySignalDisplay, preferredLauncher?: DiscoveryLauncherKey) => {
    const nextLauncher = preferredLauncher ?? launcherForSignal(signal)
    setSelectedLauncher(nextLauncher)
    const nextZone = zoneForLauncher(nextLauncher)
    if (nextZone === "review" || nextZone === "reports") {
      onOpenSignalCase?.(signal.id, nextZone)
      if (!onOpenSignalCase) {
        onSelectSignal(signal.id)
        onOpenZone?.(nextZone)
      }
      return
    }

    onSelectSignal(signal.id)
  }

  const handleStart = () => {
    if (selectedLauncher === "discovery") {
      const nextQuery = draftPrompt.trim() || activeGhostPrompt
      const nextRecentSearches = rememberDiscoverySearch(recentDiscoverySearches, nextQuery)
      setRecentDiscoverySearches(nextRecentSearches)
      if (onSubmitDiscoveryQuery) {
        onSubmitDiscoveryQuery(nextQuery)
        return
      }
      void executeDiscoveryCommandWithFilters(nextQuery)
      return
    }

    const target = recentSignals[0] ?? topSignals[0]
    if (target) {
      const nextZone = zoneForLauncher(selectedLauncher)
      if (nextZone === "review" || nextZone === "reports") {
        onOpenSignalCase?.(target.id, nextZone)
        if (!onOpenSignalCase) {
          onSelectSignal(target.id)
        }
      } else {
        onSelectSignal(target.id)
      }
    }

    onOpenZone?.(zoneForLauncher(selectedLauncher))
  }

  const handleLauncherSelect = (launcher: DiscoveryLauncherKey) => {
    setSelectedLauncher(launcher)
    setDraftPrompt(launcher === "discovery" ? "" : launcherDraft(launcher, activeWatchlistCount))
    setCommandResult(null)
    setRunState("idle")
    setIsRefineScopeOpen(false)
    setIsOptionsOpen(false)
  }

  const executeDiscoveryCommandWithFilters = (query: string) => {
    setRunState("running")
    setIntentError(null)
    setCommandResult(null)

    return fetch("/api/safety/discovery-command", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query,
        faers: {
          dateFrom: faersDateFrom.replace(/-/g, ''),
          dateTo: faersDateTo.replace(/-/g, ''),
          seriousOnly: faersSeriousOnly,
        },
      }),
    })
      .then(async (response) => {
        if (!response.ok) {
          const payload = (await response.json().catch(() => ({}))) as { error?: string }
          throw new Error(
            formatDiscoveryComposerError(
              response.status,
              payload.error,
              `Failed to execute discovery command (${response.status})`,
              "run",
            ),
          )
        }

        return response.json() as Promise<{ result: DiscoveryCommandResult }>
      })
      .then((payload) => {
        let nextResult = payload.result

        if (payload.result.kind === "watchlist-review" && payload.result.product) {
          const latestSignal = latestSignalForProduct(payload.result.product.name, payload.result.product.activeIngredient)
          if (latestSignal) {
            nextResult = {
              ...payload.result,
              summary: latestSignal.summary,
              actions: [
                {
                  id: "review-zone",
                  title: "Open review zone",
                  detail: `Reviewing the latest signal for ${latestSignal.product} in the Review zone.`,
                },
              ],
            }
            setSelectedLauncher("review")
            onSelectSignal(latestSignal.id)
            onOpenZone?.("review")
          }
        }

        setCommandResult(nextResult)
        setRunState("ready")
        if (payload.result.kind === "watchlist-add") {
          onProductAdded?.()
        }
      })
      .catch((error) => {
        setRunState("error")
        setIntentError(error instanceof Error ? error.message : "Unexpected error executing discovery command.")
      })
  }

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setGhostPromptIndex(0)
      setGhostPromptLength(0)
      setGhostPromptPhase("typing")
    })

    return () => {
      window.cancelAnimationFrame(frame)
    }
  }, [discoveryGhostPrompts])

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setShowSecondaryIntentActions(false)
    })

    return () => {
      window.cancelAnimationFrame(frame)
    }
  }, [draftPrompt, primaryIntentAction?.title, selectedLauncher])

  useEffect(() => {
    if (selectedLauncher !== "discovery" || draftPrompt.trim().length > 0 || discoveryGhostPrompts.length === 0) {
      return
    }

    const isTyping = ghostPromptPhase === "typing"
    const isHolding = ghostPromptPhase === "holding"
    const isDeleting = ghostPromptPhase === "deleting"

    const timeoutId = window.setTimeout(() => {
      if (isTyping) {
        if (ghostPromptLength < activeGhostPrompt.length) {
          setGhostPromptLength((current) => current + 1)
          return
        }

        setGhostPromptPhase("holding")
        return
      }

      if (isHolding) {
        setGhostPromptPhase("deleting")
        return
      }

      if (isDeleting) {
        if (ghostPromptLength > 0) {
          setGhostPromptLength((current) => current - 1)
          return
        }

        setGhostPromptIndex((current) => (current + 1) % discoveryGhostPrompts.length)
        setGhostPromptPhase("typing")
      }
    }, isTyping ? 42 : isHolding ? 900 : 18)

    return () => {
      window.clearTimeout(timeoutId)
    }
  }, [activeGhostPrompt, discoveryGhostPrompts, draftPrompt, ghostPromptLength, ghostPromptPhase, selectedLauncher])

  useEffect(() => {
    const resetIntentState = () => {
      setIntentPreview(null)
      setIntentError(null)
      setIntentState("idle")
    }

    if (selectedLauncher !== "discovery") {
      const frame = window.requestAnimationFrame(resetIntentState)
      return () => {
        window.cancelAnimationFrame(frame)
      }
    }

    let cancelled = false
    const query = draftPrompt.trim()

    if (query.length === 0) {
      const frame = window.requestAnimationFrame(resetIntentState)
      return () => {
        window.cancelAnimationFrame(frame)
      }
    }

    if (classifyDiscoveryCommand(query).kind === "drug-research") {
      const frame = window.requestAnimationFrame(resetIntentState)
      return () => {
        window.cancelAnimationFrame(frame)
      }
    }

    const timeoutId = window.setTimeout(() => {
      setIntentState("loading")
      setIntentError(null)

      fetch(`/api/safety/discovery-intent?q=${encodeURIComponent(query)}`, {
        credentials: "include",
      })
        .then(async (response) => {
          if (!response.ok) {
            const payload = (await response.json().catch(() => ({}))) as { error?: string }
            throw new Error(
              formatDiscoveryComposerError(
                response.status,
                payload.error,
                `Failed to infer discovery intent (${response.status})`,
                "intent",
              ),
            )
          }

          return response.json() as Promise<{ intent: DiscoveryIntentPreview }>
        })
        .then((payload) => {
          if (cancelled) {
            return
          }
          setIntentPreview(payload.intent)
          setIntentState("ready")
        })
        .catch((error) => {
          if (cancelled) {
            return
          }
          setIntentState("error")
          setIntentError(error instanceof Error ? error.message : "Unexpected error inferring discovery intent.")
        })
    }, 220)

    return () => {
      cancelled = true
      window.clearTimeout(timeoutId)
    }
  }, [activeWatchlistCount, draftPrompt, selectedLauncher])

  const resumeCards = (recentSignals.length > 0 ? recentSignals : topSignals).slice(0, 3)
  const suggestedCards = (topSignals.length > 0 ? topSignals : literatureSignals).slice(0, 3)

  return (
    <section className="space-y-4">
      <div className={cn("grid gap-5", canvasMode ? "xl:grid-cols-[minmax(0,1fr)_280px]" : "xl:grid-cols-[minmax(0,1fr)_280px]")}>
        <main className="min-w-0 space-y-4">
          <section className="grid gap-5 xl:grid-cols-[260px_minmax(0,1fr)]">
            <section className="space-y-4 rounded-[28px] border border-border/60 bg-card/95 p-4 shadow-[0_24px_70px_-58px_rgba(15,23,42,0.18)] backdrop-blur-xl dark:bg-card/90">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.22em] text-muted-foreground">Workflows</p>
                <h2 className="sr-only">Workflows</h2>
              </div>

              <div className="space-y-1.5">
                {workflowCards.map((card) => (
                  <button
                    key={card.key}
                    type="button"
                    onClick={() => handleLauncherSelect(card.key)}
                    aria-label={card.title}
                    className={cn(
                      "flex w-full items-center justify-between rounded-[14px] px-3 py-2.5 text-left transition",
                      selectedLauncher === card.key
                        ? "bg-primary/8 text-primary dark:bg-primary/14"
                        : "hover:bg-muted/70",
                    )}
                  >
                    <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
                      {card.title}
                    </span>
                    <span aria-hidden="true" className="text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground">
                      {card.metric}
                    </span>
                  </button>
                ))}
              </div>

              <div className="border-t border-border/50 pt-4">
                <p className="text-[10px] font-black uppercase tracking-[0.22em] text-muted-foreground">Tools</p>
                <h3 className="sr-only">Tools</h3>
                <div className="mt-3 space-y-1.5">
                  {toolCards.map((tool) => (
                    <button
                      key={tool.key}
                      type="button"
                      onClick={() => handleLauncherSelect(tool.key)}
                      aria-label={tool.title}
                      className={cn(
                        "flex w-full items-center justify-between rounded-[14px] px-3 py-2.5 text-left transition",
                        selectedLauncher === tool.key
                          ? "bg-primary/8 text-primary dark:bg-primary/14"
                          : "hover:bg-muted/70",
                      )}
                    >
                      <span className="flex items-center gap-2 text-sm font-semibold text-foreground">{tool.title}</span>
                      <span aria-hidden="true" className="text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground">
                        {tool.metric}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-border/50 pt-4">
                <p className="text-[10px] font-black uppercase tracking-[0.22em] text-muted-foreground">Recents</p>
                <h3 className="sr-only">Recents</h3>
                <div className="mt-3 space-y-1">
                  {resumeCards.length > 0 ? (
                    resumeCards.map((signal) => (
                      <button
                        key={`${signal.id}-menu-recent`}
                        type="button"
                        onClick={() => handleOpenSignalWorkflow(signal)}
                        className="flex w-full items-center gap-3 rounded-[12px] px-2 py-2 text-left transition hover:bg-muted/70"
                      >
                        <span className="h-2 w-2 rounded-sm bg-emerald-500" />
                        <span className="min-w-0 truncate text-sm font-medium text-foreground">
                          {signal.product} {signal.event ? `- ${signal.event}` : ""}
                        </span>
                      </button>
                    ))
                  ) : (
                    <p className="px-2 text-sm text-muted-foreground">No recent investigations yet.</p>
                  )}
                </div>
              </div>
            </section>

            <section className="space-y-4">
              {selectedLauncher === "review" && reviewSlot ? (
                <section className="space-y-4">
                  {reviewSlot}
                </section>
              ) : null}

              {selectedLauncher === "discovery" && resumeCards.length > 0 ? (
                <section className="rounded-[22px] border border-border/60 bg-card/95 p-4 shadow-[0_20px_60px_-56px_rgba(15,23,42,0.16)] backdrop-blur-xl dark:bg-card/90">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-[0.18em] text-muted-foreground">Resume latest case</p>
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">
                        Reopen the most recent safety case from Discovery before starting a brand-new query.
                      </p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <SignalSuggestionCard
                      signal={resumeCards[0]}
                      label={launcherLabelForSignal(resumeCards[0])}
                      description={resumeDescriptionForSignal(resumeCards[0])}
                      onOpen={() => handleOpenSignalWorkflow(resumeCards[0])}
                    />
                  </div>
                </section>
              ) : null}

              {selectedLauncher !== "review" ? (
              <section className="p-0">
                <div className="rounded-[22px] border border-border/60 bg-background p-4 shadow-sm">
                  <div className="relative min-h-[118px]">
                    {selectedLauncher === "discovery" && draftPrompt.trim().length === 0 && activeGhostPrompt.length > 0 ? (
                      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                        <div className="flex h-full items-start">
                          <p className="pt-[1px] text-[15px] leading-7 text-foreground/36">
                            <span>{visibleGhostPrompt}</span>
                            <span className="ml-[1px] inline-block h-[1.05em] w-[1px] translate-y-[2px] animate-pulse bg-foreground/35 align-top" />
                          </p>
                        </div>
                      </div>
                    ) : null}

                    <textarea
                      value={draftPrompt}
                      onChange={(event) => setDraftPrompt(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" && !event.shiftKey) {
                          event.preventDefault()
                          handleStart()
                        }
                      }}
                      placeholder={selectedLauncher === "discovery" ? "" : launcherPlaceholder(selectedLauncher, activeWatchlistCount)}
                      aria-label={selectedLauncher === "discovery" ? "Research query" : `${activeLauncher.title} query`}
                      className="relative z-10 min-h-[118px] w-full resize-none border-0 bg-transparent text-[15px] leading-7 text-foreground placeholder:text-muted-foreground focus:outline-none"
                    />
                  </div>

                  {showDiscoveryScopeControls ? (
                    <div className="mt-3 grid gap-3 border-t border-border/50 pt-3 md:grid-cols-[1fr_1fr_auto]">
                      <label className="text-xs text-muted-foreground">
                        <span className="mb-1 block font-medium text-foreground">FAERS window start</span>
                        <input
                          type="date"
                          aria-label="FAERS window start"
                          value={faersDateFrom}
                          max={faersDateTo}
                          onChange={(event) => setFaersDateFrom(event.target.value)}
                          className="w-full rounded-[12px] border border-border/60 bg-card px-3 py-2 text-sm text-foreground focus:border-foreground/20 focus:outline-none"
                        />
                      </label>
                      <label className="text-xs text-muted-foreground">
                        <span className="mb-1 block font-medium text-foreground">FAERS window end</span>
                        <input
                          type="date"
                          aria-label="FAERS window end"
                          value={faersDateTo}
                          min={faersDateFrom}
                          max={new Date().toISOString().slice(0, 10)}
                          onChange={(event) => setFaersDateTo(event.target.value)}
                          className="w-full rounded-[12px] border border-border/60 bg-card px-3 py-2 text-sm text-foreground focus:border-foreground/20 focus:outline-none"
                        />
                      </label>
                      <div className="flex items-end">
                        <button
                          type="button"
                          aria-pressed={faersSeriousOnly}
                          onClick={() => setFaersSeriousOnly((current) => !current)}
                          className={cn(
                            "inline-flex h-10 items-center justify-center rounded-full border px-4 text-xs font-semibold transition",
                            faersSeriousOnly
                              ? "border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-400/25 dark:bg-rose-500/10 dark:text-rose-100"
                              : "border-border/60 bg-card text-foreground hover:border-foreground/15 hover:bg-muted",
                          )}
                        >
                          Serious only
                        </button>
                      </div>
                    </div>
                  ) : null}

                  {(selectedLauncher === "discovery" || commandResult?.kind === "watchlist-review") && (hasTypedDiscoveryPrompt || runState === "running" || commandResult || intentError) ? (
                    <div className="mt-4 space-y-3 border-t border-border/50 pt-3">
                      {hasTypedDiscoveryPrompt && intentPreview && !isDirectScanMode ? (
                        <>
                          {primaryIntentAction ? (
                            <div className="space-y-2 rounded-[18px] border border-sky-200/80 bg-sky-50/60 px-4 py-3 dark:border-sky-400/20 dark:bg-sky-500/8">
                              <div>
                                <p className="text-[10px] font-black uppercase tracking-[0.16em] text-sky-800 dark:text-sky-200">
                                  Recommended next move
                                </p>
                                {intentActionLead ? <p className="mt-2 text-sm leading-6 text-sky-950 dark:text-sky-100">{intentActionLead}</p> : null}
                                <button
                                  type="button"
                                  onClick={() => setDraftPrompt(primaryIntentAction.title)}
                                  className="mt-2 rounded-full border border-sky-300 bg-sky-100 px-3 py-1.5 text-left text-xs font-semibold text-sky-900 transition hover:border-sky-400 hover:bg-sky-200 dark:border-sky-400/30 dark:bg-sky-500/16 dark:text-sky-100 dark:hover:bg-sky-500/24"
                                >
                                  {primaryIntentAction.title}
                                </button>
                              </div>

                              {secondaryIntentActions.length > 0 ? (
                                <div>
                                  <button
                                    type="button"
                                    onClick={() => setShowSecondaryIntentActions((current) => !current)}
                                    className="rounded-full border border-sky-200/80 bg-sky-50/70 px-3 py-1.5 text-left text-xs font-medium text-sky-900 transition hover:border-sky-300 hover:bg-sky-100 dark:border-sky-400/20 dark:bg-sky-500/8 dark:text-sky-100 dark:hover:bg-sky-500/14"
                                  >
                                    More options
                                  </button>

                                  {showSecondaryIntentActions ? (
                                    <>
                                      <p className="mt-3 text-[10px] font-black uppercase tracking-[0.16em] text-sky-800 dark:text-sky-200">
                                        Secondary moves
                                      </p>
                                      <div className="mt-2 flex flex-wrap gap-2">
                                        {secondaryIntentActions.map((intent) => (
                                          <button
                                            key={intent.title}
                                            type="button"
                                            onClick={() => setDraftPrompt(intent.title)}
                                            className="rounded-full border border-sky-200/80 bg-sky-50/70 px-3 py-1.5 text-left text-xs font-medium text-sky-900 transition hover:border-sky-300 hover:bg-sky-100 dark:border-sky-400/20 dark:bg-sky-500/8 dark:text-sky-100 dark:hover:bg-sky-500/14"
                                          >
                                            {intent.title}
                                          </button>
                                        ))}
                                      </div>
                                    </>
                                  ) : null}
                                </div>
                              ) : null}
                            </div>
                          ) : null}
                        </>
                      ) : hasTypedDiscoveryPrompt && intentState === "loading" && !isDirectScanMode ? (
                        <p className="text-sm text-muted-foreground">Interpreting the research query...</p>
                      ) : null}

                      {runState === "running" ? (
                        <p className="rounded-[16px] border border-border/60 bg-muted/30 px-3 py-2 text-sm text-muted-foreground">
                          Signals Agent is executing the request...
                        </p>
                      ) : null}

                      {intentError ? (
                        <div className="rounded-[18px] border border-rose-200/80 bg-rose-50/70 px-4 py-3 dark:border-rose-400/20 dark:bg-rose-500/8">
                          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-rose-800 dark:text-rose-200">Access issue</p>
                          <p className="mt-2 text-sm leading-6 text-rose-900 dark:text-rose-100">{intentError}</p>
                        </div>
                      ) : null}

                      {commandResult ? (
                        <div className="rounded-[18px] border border-border/60 bg-muted/30 px-4 py-3">
                          <p className="text-sm font-semibold text-foreground">{commandResult.runLabel}</p>
                          <p className="mt-1 text-sm leading-6 text-muted-foreground">{commandResult.summary}</p>
                          {commandResult.kind === "drug-research" && commandResult.canAddToWatchlist && isPVAdmin && commandResult.product ? (
                            <div className="mt-3">
                              <button
                                type="button"
                                onClick={() => void executeDiscoveryCommandWithFilters(`Add ${commandResult.product?.name} to watch list`)}
                                className="inline-flex items-center gap-2 rounded-full border border-sky-300 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-900 transition hover:border-sky-400 hover:bg-sky-100 dark:border-sky-400/20 dark:bg-sky-500/10 dark:text-sky-100 dark:hover:bg-sky-500/20"
                              >
                                Add to watchlist
                              </button>
                            </div>
                          ) : null}
                          {commandResult.actions.length > 0 ? (
                            <div className="mt-3 space-y-2">
                              {commandResult.actions.map((action) => (
                                <div key={action.id} className="rounded-[14px] border border-border/50 bg-background/70 px-3 py-2.5">
                                  <p className="text-sm font-semibold text-foreground">{action.title}</p>
                                  <p className="mt-1 text-sm leading-6 text-muted-foreground">{action.detail}</p>
                                </div>
                              ))}
                            </div>
                          ) : null}
                        </div>
                      ) : null}

                    </div>
                  ) : null}

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-border/50 pt-3">
                    <div className="flex flex-wrap items-center gap-2">
                      {selectedLauncher === "discovery" ? (
                        <button
                          type="button"
                          onClick={() => setIsRefineScopeOpen((current) => !current)}
                          className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-card px-3 py-1.5 text-xs font-medium text-foreground transition hover:border-foreground/15 hover:bg-muted"
                          aria-label="Refine scope"
                        >
                          Refine scope
                          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                        </button>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => setIsOptionsOpen((current) => !current)}
                        className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-card px-3 py-1.5 text-xs font-medium text-foreground transition hover:border-foreground/15 hover:bg-muted"
                        aria-label={isOptionsOpen ? "Hide options" : "Open options"}
                      >
                        Options
                        <ChevronDown className={cn("h-3.5 w-3.5 text-muted-foreground transition", isOptionsOpen ? "rotate-180" : "rotate-0")} />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={handleStart}
                      disabled={selectedLauncher !== "discovery" && selectedLauncher !== "review" && selectedLauncher !== "report" && topSignals.length === 0 && recentSignals.length === 0}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-primary bg-primary text-primary-foreground transition enabled:hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
                      aria-label={startActionLabel === "Send" ? "Submit" : "Open tool"}
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                  </div>

                  {isOptionsOpen ? (
                    <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-border/50 pt-2">
                      <button
                        type="button"
                        className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-card px-3 py-1.5 text-xs font-medium text-foreground transition hover:border-foreground/15 hover:bg-muted"
                        aria-label={`Select output type: ${activeLauncher.title}`}
                      >
                        {activeLauncher.title}
                        <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                      </button>
                      <button
                        type="button"
                        className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-card px-3 py-1.5 text-xs font-medium text-foreground transition hover:border-foreground/15 hover:bg-muted"
                        aria-label="Select template"
                      >
                        General
                        <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setExtendedThinking((current) => !current)}
                        className={cn(
                          "inline-flex h-8 items-center justify-center rounded-full border px-3 text-xs font-medium transition",
                          extendedThinking
                            ? "border-primary/40 bg-primary/10 text-primary"
                            : "border-border/60 bg-card text-foreground hover:border-foreground/15 hover:bg-muted",
                        )}
                        aria-label="Toggle extended thinking"
                      >
                        Extended
                      </button>
                      <button
                        type="button"
                        onClick={() => setDraftPrompt(launcherDraft(selectedLauncher, activeWatchlistCount))}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border/60 bg-card text-foreground transition hover:border-foreground/15 hover:bg-muted"
                        aria-label="Attach"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  ) : null}
                </div>
              </section>
              ) : null}

              {!hideDiscoveryRecommendationCards && selectedLauncher !== "review" && (showSearchHistory || resumeCards.length > 0 || suggestedCards.length > 0) ? (
                <section className="grid gap-4 xl:grid-cols-2">
                  {showSearchHistory ? (
                    <section className="rounded-[24px] border border-border/60 bg-card/95 p-4 shadow-[0_20px_60px_-56px_rgba(15,23,42,0.16)] backdrop-blur-xl dark:bg-card/90">
                      <h3 className="text-base font-semibold text-foreground">Jump back in</h3>
                      <div className="mt-4 space-y-3">
                        {recentDiscoverySearches.map((search) => (
                          <button
                            key={`${search.query}-${search.createdAt}`}
                            type="button"
                            onClick={() => {
                              setSelectedLauncher("discovery")
                              setDraftPrompt(search.query)
                              setCommandResult(null)
                              setRunState("idle")
                            }}
                            className="w-full rounded-[18px] border border-border/60 bg-background/80 px-4 py-3 text-left transition hover:border-foreground/15 hover:bg-muted/60"
                          >
                            <p className="text-sm font-semibold text-foreground">{search.query}</p>
                            <p className="mt-1 text-sm leading-6 text-muted-foreground">
                              Reopen this previous Discovery search and continue from the composer.
                            </p>
                            <p className="mt-2 text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground">
                              {formatRecentSearchTime(search.createdAt)}
                            </p>
                          </button>
                        ))}
                      </div>
                    </section>
                  ) : resumeCards.length > 0 ? (
                    <section className="rounded-[24px] border border-border/60 bg-card/95 p-4 shadow-[0_20px_60px_-56px_rgba(15,23,42,0.16)] backdrop-blur-xl dark:bg-card/90">
                      <h3 className="text-base font-semibold text-foreground">Jump back in</h3>
                      <div className="mt-4 space-y-3">
                        {resumeCards.map((signal) => (
                          <SignalSuggestionCard
                            key={`${signal.id}-jump-back-in`}
                            signal={signal}
                            label={launcherLabelForSignal(signal)}
                            description={resumeDescriptionForSignal(signal)}
                            onOpen={() => handleOpenSignalWorkflow(signal)}
                          />
                        ))}
                      </div>
                    </section>
                  ) : null}

                  {suggestedCards.length > 0 ? (
                    <section className="rounded-[24px] border border-border/60 bg-card/95 p-4 shadow-[0_20px_60px_-56px_rgba(15,23,42,0.16)] backdrop-blur-xl dark:bg-card/90">
                      <h3 className="text-base font-semibold text-foreground">Suggested based on your work</h3>
                      <div className="mt-4 space-y-3">
                        {suggestedCards.map((signal) => (
                          <SignalSuggestionCard
                            key={`${signal.id}-suggested`}
                            signal={signal}
                            label={nextWorkflowLabelForSignal(signal)}
                            description={nextWorkflowDescriptionForSignal(signal)}
                            onOpen={() => handleOpenSignalWorkflow(signal, nextWorkflowForSignal(signal))}
                          />
                        ))}
                      </div>
                    </section>
                  ) : null}
                </section>
              ) : null}

              {showOperationalPanels ? (
                <section className="grid gap-4 xl:grid-cols-2">
                  <DrugWatchlistPanel
                    products={monitoredProducts}
                    isPVAdmin={isPVAdmin}
                    onProductAdded={onProductAdded ?? (() => undefined)}
                  />

                  <WatchlistScanPanel
                    products={monitoredProducts}
                    onScanComplete={onScanComplete ?? (() => undefined)}
                    onStageReviewItem={
                      onStageReviewItem
                        ? async (item) => {
                            await onStageReviewItem(item)
                            setSelectedLauncher("review")
                          }
                        : undefined
                    }
                  />
                </section>
              ) : null}

              {selectedLauncher === "review" && reviewSlot ? null : null}
            </section>
          </section>

        </main>

      </div>

    </section>
  )
}

function defaultFaersWindow() {
  const dateTo = new Date()
  const dateFrom = new Date(dateTo)
  dateFrom.setMonth(dateFrom.getMonth() - 3)
  return {
    dateFrom: dateFrom.toISOString().slice(0, 10),
    dateTo: dateTo.toISOString().slice(0, 10),
  }
}

const RECENT_DISCOVERY_SEARCHES_STORAGE_KEY = "safety-recent-discovery-searches"
const MAX_RECENT_DISCOVERY_SEARCHES = 3

function loadRecentDiscoverySearches(): RecentDiscoverySearch[] {
  if (typeof window === "undefined") {
    return []
  }

  try {
    const raw = window.localStorage.getItem(RECENT_DISCOVERY_SEARCHES_STORAGE_KEY)
    if (!raw) {
      return []
    }

    const parsed = JSON.parse(raw) as RecentDiscoverySearch[]
    return parsed.filter((entry) => typeof entry.query === "string" && typeof entry.createdAt === "string")
  } catch {
    return []
  }
}

function rememberDiscoverySearch(currentSearches: RecentDiscoverySearch[], query: string) {
  const trimmedQuery = query.trim()
  if (!trimmedQuery) {
    return currentSearches
  }

  const nextSearches = [
    {
      query: trimmedQuery,
      createdAt: new Date().toISOString(),
    },
    ...currentSearches.filter((entry) => entry.query.toLowerCase() !== trimmedQuery.toLowerCase()),
  ].slice(0, MAX_RECENT_DISCOVERY_SEARCHES)

  if (typeof window !== "undefined") {
    window.localStorage.setItem(RECENT_DISCOVERY_SEARCHES_STORAGE_KEY, JSON.stringify(nextSearches))
  }

  return nextSearches
}

function formatRecentSearchTime(createdAt: string) {
  const timestamp = new Date(createdAt)
  if (Number.isNaN(timestamp.getTime())) {
    return "Recent search"
  }

  return `Searched ${timestamp.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })}`
}

function formatMethodLabel(method: string) {
  switch (method) {
    case "comparative-review":
      return "Comparative review"
    case "literature-deep-dive":
      return "Literature deep dive"
    case "case-series-triage":
      return "Signal surveillance"
    case "rwd-validation":
      return "RWD validation"
    default:
      return "Signal surveillance"
  }
}

function formatIntentActionLead(intentPreview: DiscoveryIntentPreview) {
  const targetLabel = intentPreview.targetProducts.length > 0
    ? intentPreview.targetProducts.map((product) => product.name).join(", ")
    : "this query"

  return `Ready to run ${formatMethodLabel(intentPreview.analyticalMethod).toLowerCase()} for ${targetLabel}.`
}

function formatDiscoveryComposerError(
  status: number,
  apiError: string | undefined,
  fallback: string,
  scope: "intent" | "run",
) {
  if (status === 401 || status === 403) {
    return scope === "intent"
      ? "Suggested intents are unavailable for your current Safety access."
      : "Signals Agent run planning is unavailable for your current Safety access."
  }

  return apiError ?? fallback
}

function sourcesLabel(signalCount: number, activeWatchlistCount: number) {
  if (activeWatchlistCount === 0) {
    return "FAERS + PubMed"
  }

  if (signalCount === 0) {
    return "Ready to scan"
  }

  return "Queue live"
}

type DiscoveryLauncherKey =
  | "discovery"
  | "review"
  | "report"
  | "find-papers"
  | "chat-with-papers"
  | "extract-data"

export type { DiscoveryLauncherKey }

interface DiscoveryLauncherCard {
  key: DiscoveryLauncherKey
  title: string
  metric: string
}

function launcherTemplateLabel(launcher: DiscoveryLauncherKey) {
  switch (launcher) {
    case "discovery":
      return "Discovery"
    case "review":
      return "Review"
    case "report":
      return "Report"
    case "find-papers":
      return "Evidence"
    case "chat-with-papers":
      return "Conversation"
    case "extract-data":
      return "Extraction"
    default:
      return "General"
  }
}

function launcherPlaceholder(launcher: DiscoveryLauncherKey, activeWatchlistCount: number) {
  switch (launcher) {
    case "discovery":
      return activeWatchlistCount > 0
        ? "Analyze and synthesize new safety signals across monitored products, clinical evidence, and recent spontaneous reports"
        : "Analyze and synthesize new safety signals for monitored products, clinical evidence, and recent spontaneous reports"
    case "review":
      return "Review the strongest emerging safety signal and organize the evidence"
    case "report":
      return "Draft a safety report from the current evidence set"
    case "find-papers":
      return "Find papers related to the current safety question"
    case "chat-with-papers":
      return "Chat with the current literature set"
    case "extract-data":
      return "Extract structured evidence from the current literature set"
    default:
      return "Start the next safety workflow"
  }
}

function launcherDraft(launcher: DiscoveryLauncherKey, activeWatchlistCount: number) {
  switch (launcher) {
    case "discovery":
      return activeWatchlistCount > 0
        ? "Analyze and synthesize new safety signals across monitored products, clinical evidence, and recent spontaneous reports."
        : "Analyze and synthesize new safety signals for monitored products, clinical evidence, and recent spontaneous reports."
    case "review":
      return "Review the strongest emerging safety signal and organize the evidence for causality assessment."
    case "report":
      return "Draft a safety report from the current evidence set and recommended follow-up actions."
    case "find-papers":
      return "Find papers related to the current safety question."
    case "chat-with-papers":
      return "Chat with the current literature set."
    case "extract-data":
      return "Extract structured evidence from the current literature set."
    default:
      return ""
  }
}

function defaultDiscoveryGhostPrompts(activeWatchlistCount: number) {
  return activeWatchlistCount > 0
    ? [
        "Compare emerging signals across priority watchlist drugs.",
        "Scan monitored products for new FAERS and literature signals.",
        "Validate leading watchlist signals across internal cases and external evidence.",
      ]
    : [
        "Scan the watchlist for emerging FAERS and literature signals.",
        "Identify the strongest new safety signal to investigate next.",
        "Synthesize internal and external evidence for a candidate watchlist signal.",
      ]
}

function rotateGhostPrompts(prompts: string[], startIndex: number) {
  if (prompts.length === 0) {
    return []
  }

  return prompts.map((_, offset) => prompts[(startIndex + offset) % prompts.length])
}

function sortSignalsByRecentActivity(left: SafetySignalDisplay, right: SafetySignalDisplay) {
  return parseRefreshTimestamp(right.lastRefresh) - parseRefreshTimestamp(left.lastRefresh)
}

function parseRefreshTimestamp(value: string) {
  const timestamp = Date.parse(value)
  return Number.isNaN(timestamp) ? 0 : timestamp
}

function launcherForSignal(signal: SafetySignalDisplay): DiscoveryLauncherKey {
  switch (signal.state) {
    case "in_review":
      return "review"
    case "monitor":
    case "confirmed":
    case "closed":
      return "report"
    default:
      return "discovery"
  }
}

function launcherLabelForSignal(signal: SafetySignalDisplay) {
  switch (launcherForSignal(signal)) {
    case "review":
      return "Review"
    case "report":
      return "Report"
    default:
      return "Discovery"
  }
}

function nextWorkflowForSignal(signal: SafetySignalDisplay): DiscoveryLauncherKey {
  switch (signal.state) {
    case "candidate":
      return "review"
    case "in_review":
    case "monitor":
    case "confirmed":
      return "report"
    default:
      return "review"
  }
}

function nextWorkflowLabelForSignal(signal: SafetySignalDisplay) {
  return nextWorkflowForSignal(signal) === "report" ? "Generate report" : "Review & validate"
}

function resumeDescriptionForSignal(signal: SafetySignalDisplay) {
  switch (launcherForSignal(signal)) {
    case "review":
      return "Resume the active validation workflow."
    case "report":
      return "Pick up the reporting workspace where it left off."
    default:
      return "Reopen the active discovery workspace."
  }
}

function nextWorkflowDescriptionForSignal(signal: SafetySignalDisplay) {
  switch (nextWorkflowForSignal(signal)) {
    case "report":
      return "Move the validated signal into report generation."
    default:
      return "Move the candidate into reviewer validation."
  }
}

function zoneForLauncher(launcher: DiscoveryLauncherKey): "discovery" | "review" | "reports" {
  switch (launcher) {
    case "review":
      return "review"
    case "report":
      return "reports"
    default:
      return "discovery"
  }
}

function MetricChip({
  label,
  value,
  compact = false,
}: {
  label: string
  value: string
  compact?: boolean
}) {
  return (
    <div className={cn("rounded-full border border-border/70 bg-background/78", compact ? "px-3 py-2" : "px-4 py-2.5")}>
      <span className="text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground">
        {label}
      </span>{" "}
      <span className="text-[10px] font-black uppercase tracking-[0.16em] text-foreground">
        {value}
      </span>
    </div>
  )
}

function PriorityBadge({ priority }: { priority: "critical" | "high" | "medium" }) {
  const classes = {
    critical: "bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300",
    high: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
    medium: "bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300",
  }
  return (
    <span className={`rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-[0.18em] ${classes[priority]}`}>
      {priority}
    </span>
  )
}

function StateBadge({ state }: { state: SafetySignalDisplay["state"] }) {
  const classes = {
    candidate: "bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300",
    in_review: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
    monitor: "bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300",
    confirmed: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
    closed: "bg-slate-200 text-slate-700 dark:bg-slate-500/15 dark:text-slate-300",
  } satisfies Record<SafetySignalDisplay["state"], string>

  const labels = {
    candidate: "Candidate",
    in_review: "In review",
    monitor: "Monitor",
    confirmed: "Confirmed",
    closed: "Closed",
  } satisfies Record<SafetySignalDisplay["state"], string>

  return (
    <span className={`rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-[0.18em] ${classes[state]}`}>
      {labels[state]}
    </span>
  )
}

function SignalSuggestionCard({
  signal,
  label,
  description,
  onOpen,
}: {
  signal: SafetySignalDisplay
  label: string
  description: string
  onOpen: () => void
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="w-full rounded-[16px] border border-border/60 bg-background/76 px-3.5 py-3.5 text-left transition hover:border-foreground/15 hover:bg-background"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="rounded-full bg-sky-100 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-sky-800 dark:bg-sky-500/15 dark:text-sky-300">
          {label}
        </span>
        <span className="text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground">
          {formatRelativeRefresh(signal.lastRefresh)}
        </span>
      </div>
      <p className="mt-2.5 text-sm font-semibold leading-6 text-foreground">
        {signal.product} {signal.event ? `- ${signal.event}` : ""}
      </p>
      <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{description}</p>
    </button>
  )
}

function EmptySuggestionCard({ title }: { title: string }) {
  return (
    <div className="rounded-[20px] border border-dashed border-border/70 bg-background/60 px-4 py-8 text-sm text-muted-foreground">
      {title}
    </div>
  )
}

function formatRelativeRefresh(value: string) {
  const timestamp = parseRefreshTimestamp(value)
  if (timestamp === 0) {
    return "recent"
  }

  const elapsedDays = Math.max(0, Math.floor((Date.now() - timestamp) / 86400000))
  if (elapsedDays === 0) {
    return "today"
  }

  if (elapsedDays < 7) {
    return `${elapsedDays}d ago`
  }

  const elapsedWeeks = Math.floor(elapsedDays / 7)
  return `${elapsedWeeks}w ago`
}