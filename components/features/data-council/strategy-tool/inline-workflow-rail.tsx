/**
 * InlineWorkflowRail Component
 * 
 * 4-state progressive disclosure workflow for SENSE phase right rail:
 * 1. summary - Static need metadata + "Next Step" CTA
 * 2. options - Recommended action + 4 selectable action cards
 * 3. execution - Inline execution controls (action-specific button)
 * 4. success - Confirmation message + next-step options
 * 
 * State machine anchored in Zustand local store.
 * Replaces multi-page SENSE → DECIDE → ACTION navigation.
 * 
 * Design spec: docs/superpowers/specs/2026-06-23-data-strategy-inline-workflow-design.md
 */

"use client"

import React, { useEffect, useState } from "react"
import { create } from "zustand"
import { CheckCircle, AlertCircle, ChevronRight, Loader2, ArrowRight } from "lucide-react"
import type { StrategyNeed, RailStep, RailState, SuccessArtifact } from "./types"
import {
  computeRecommendation,
  computeAuditContext,
  getActionConfig,
  ACTION_CONFIG,
} from "../../../../lib/services/strategy-tool/recommendation-helpers"

/**
 * Zustand store for rail state machine
 * Local to component lifecycle — not persisted across route changes
 */
interface RailStore extends RailState {
  // State setters
  setSummaryStep: () => void
  setOptionsStep: (action: "reuse" | "source" | "defer" | "monitor") => void
  setExecutionStep: () => void
  setSuccessStep: (artifact: SuccessArtifact) => void
  resetRail: () => void
  setInlineError: (error?: string) => void
}

const useRailStore = create<RailStore>((set) => ({
  railStep: "summary",
  selectedAction: undefined,
  isExecutingInline: false,
  inlineError: undefined,
  inlineSuccessArtifact: undefined,

  setSummaryStep: () => set({ railStep: "summary", inlineError: undefined }),
  setOptionsStep: (action) => {
    // Create a recommendation object with the selected action
    const recommendation: any = {
      action,
      rationale: `Selected ${action} action`,
      confidence: 0.8,
    }
    set({ railStep: "options", selectedAction: recommendation })
  },
  setExecutionStep: () =>
    set((state) => ({
      railStep: "execution",
      isExecutingInline: true,
      inlineError: undefined,
    })),
  setSuccessStep: (artifact) =>
    set({
      railStep: "success",
      isExecutingInline: false,
      inlineSuccessArtifact: artifact,
    }),
  resetRail: () => {
    set({
      railStep: "summary",
      selectedAction: undefined,
      isExecutingInline: false,
      inlineError: undefined,
      inlineSuccessArtifact: undefined,
    })
  },
  setInlineError: (error) => set({ inlineError: error, isExecutingInline: false }),
}))

interface InlineWorkflowRailProps {
  need: StrategyNeed
  ffpRaw: number
  demandScore: number
  onActionExecuted?: (artifact: SuccessArtifact) => void
}

/**
 * Main rail component with 4-state UI
 */
export function InlineWorkflowRail({
  need,
  ffpRaw,
  demandScore,
  onActionExecuted,
}: InlineWorkflowRailProps) {
  // Rail state machine
  const {
    railStep,
    selectedAction,
    isExecutingInline,
    inlineError,
    inlineSuccessArtifact,
    setSummaryStep,
    setOptionsStep,
    setExecutionStep,
    setSuccessStep,
    resetRail,
    setInlineError,
  } = useRailStore()

  // Compute recommendation and audit context
  const recommendation = computeRecommendation(ffpRaw, demandScore)
  const auditContext = computeAuditContext(need.ta, demandScore)

  // State transitions
  const handleNextStep = () => {
    if (railStep === "summary") {
      setOptionsStep(recommendation.action)
    }
  }

  const handleSelectAction = (action: keyof typeof ACTION_CONFIG) => {
    const config = getActionConfig(action)
    setOptionsStep({ ...recommendation, action } as any)
  }

  const handleExecuteAction = async () => {
    setExecutionStep()

    try {
      // Simulate action execution (will be replaced with real execution in Phase 3)
      await new Promise((resolve) => setTimeout(resolve, 1500))

      const action = selectedAction?.action || ("monitor" as const)
      const artifact: SuccessArtifact = {
        id: `exec-${Date.now()}`,
        action,
        message: `${getActionConfig(action).label} executed successfully`,
        timestamp: new Date().toISOString(),
        metadata: {
          needKey: `${need.ta}:${need.useCase}`,
          ffpRaw,
          demandScore,
          relatedRequests: auditContext.relatedRequests,
        },
      }

      setSuccessStep(artifact)
      onActionExecuted?.(artifact)
    } catch (error) {
      setInlineError(
        error instanceof Error ? error.message : "Failed to execute action"
      )
    }
  }

  const handleReset = () => {
    resetRail()
  }

  // Render based on rail step
  switch (railStep) {
    case "summary":
      return <SummaryStep need={need} recommendation={recommendation} onNext={handleNextStep} />

    case "options":
      return (
        <OptionsStep
          need={need}
          recommendation={recommendation}
          auditContext={auditContext}
          onSelectAction={handleSelectAction}
          onExecute={handleExecuteAction}
          isLoading={isExecutingInline}
          error={inlineError}
        />
      )

    case "execution":
      return <ExecutionStep selectedAction={selectedAction?.action || "monitor"} />

    case "success":
      return (
        <SuccessStep
          artifact={inlineSuccessArtifact}
          onClose={handleReset}
        />
      )

    default:
      return null
  }
}

/**
 * State 1: Summary
 * Static need metadata + "Next Step" CTA
 */
function SummaryStep({
  need,
  recommendation,
  onNext,
}: {
  need: StrategyNeed
  recommendation: ReturnType<typeof computeRecommendation>
  onNext: () => void
}) {
  return (
    <div className="space-y-3 p-3 bg-card border border-border/60 rounded-lg shadow-sm">
      {/* Header */}
      <div>
        <h3 className="text-sm font-semibold text-foreground">{need.ta}</h3>
        <p className="text-xs text-muted-foreground mt-0.5">{need.useCase}</p>
      </div>

      {/* Metadata pills */}
      <div className="flex gap-1.5 flex-wrap">
        <span className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-200 text-xs rounded">
          {need.band}
        </span>
        <span className="px-2 py-0.5 bg-purple-100 dark:bg-purple-900/40 text-purple-800 dark:text-purple-200 text-xs rounded">
          Tier: {need.tier}
        </span>
      </div>

      {/* Recommendation preview */}
      <div className="bg-slate-50 dark:bg-slate-900/40 p-2.5 rounded border border-slate-200 dark:border-slate-700/50">
        <div className="text-xs font-semibold text-foreground">Agent Recommendation</div>
        <div className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
          {recommendation.rationale}
        </div>
      </div>

      {/* CTA */}
      <button
        onClick={onNext}
        className="w-full bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white text-sm font-medium py-2 rounded flex items-center justify-center gap-2 transition"
      >
        Next Step
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  )
}

/**
 * State 2: Options
 * Recommended action + 4 selectable action cards
 */
function OptionsStep({
  need,
  recommendation,
  auditContext,
  onSelectAction,
  onExecute,
  isLoading,
  error,
}: {
  need: StrategyNeed
  recommendation: ReturnType<typeof computeRecommendation>
  auditContext: ReturnType<typeof computeAuditContext>
  onSelectAction: (action: keyof typeof ACTION_CONFIG) => void
  onExecute: () => void
  isLoading: boolean
  error?: string
}) {
  const actions = ["reuse", "source", "defer", "monitor"] as const

  return (
    <div className="space-y-3 p-3 bg-card border border-border/60 rounded-lg shadow-sm">
      {/* Recommended action banner */}
      <div className="bg-blue-50 dark:bg-blue-900/15 border border-blue-200 dark:border-blue-800/40 p-2.5 rounded">
        <div className="text-xs font-semibold text-blue-900 dark:text-blue-100">
          ✨ Agent Recommendation
        </div>
        <div className="text-sm font-medium text-blue-900 dark:text-blue-100 mt-0.5">
          {getActionConfig(recommendation.action).label}
        </div>
        <div className="text-xs text-blue-800 dark:text-blue-200 mt-0.5">
          Confidence: {(recommendation.confidence * 100).toFixed(0)}%
        </div>
      </div>

      {/* Action cards */}
      <div className="space-y-1.5">
        <div className="text-xs font-semibold text-foreground">Other options:</div>
        <div className="grid grid-cols-2 gap-1.5">
          {actions.map((action) => {
            const config = getActionConfig(action)
            const isRecommended = action === recommendation.action
            return (
              <button
                key={action}
                onClick={() => onSelectAction(action)}
                disabled={isLoading}
                className={`p-2 rounded border-2 text-center transition ${
                  isRecommended
                    ? "border-blue-600 bg-blue-50 dark:bg-blue-900/20"
                    : "border-border/50 hover:border-blue-400/60 dark:border-border/40 dark:hover:border-blue-600/60"
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                <div className="text-sm font-medium text-foreground">{config.label}</div>
                {isRecommended && (
                  <div className="text-xs text-blue-600 dark:text-blue-400 mt-0.5">
                    Recommended
                  </div>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Audit context */}
      {auditContext.relatedRequests.length > 0 && (
        <div className="bg-slate-50 dark:bg-slate-900/40 p-2.5 rounded border border-slate-200 dark:border-slate-700/50">
          <div className="text-xs font-semibold text-foreground">Related Requests</div>
          <div className="text-xs text-muted-foreground mt-0.5 space-y-0.5">
            {auditContext.relatedRequests.map((req) => (
              <div key={req}>• {req}</div>
            ))}
          </div>
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/15 border border-red-200 dark:border-red-800/40 p-2.5 rounded flex gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-red-700 dark:text-red-300">{error}</div>
        </div>
      )}

      {/* Execute button */}
      <button
        onClick={onExecute}
        disabled={isLoading}
        className="w-full bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600 text-white text-sm font-medium py-2 rounded flex items-center justify-center gap-2 transition disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Executing...
          </>
        ) : (
          <>
            Execute
            <ArrowRight className="w-4 h-4" />
          </>
        )}
      </button>
    </div>
  )
}

/**
 * State 3: Execution
 * Loading state during action execution
 */
function ExecutionStep({ selectedAction }: { selectedAction: string }) {
  const config = getActionConfig(selectedAction as any)

  return (
    <div className="space-y-3 p-3 bg-card border border-border/60 rounded-lg shadow-sm">
      <div className="flex flex-col items-center justify-center py-6 space-y-3">
        <Loader2 className="w-8 h-8 text-blue-600 dark:text-blue-400 animate-spin" />
        <div className="text-center">
          <div className="text-sm font-semibold text-foreground">
            Executing {config.label}
          </div>
          <div className="text-xs text-muted-foreground mt-0.5">
            Processing your request...
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * State 4: Success
 * Confirmation message + next-step options
 */
function SuccessStep({
  artifact,
  onClose,
}: {
  artifact?: SuccessArtifact
  onClose: () => void
}) {
  if (!artifact) return null

  const config = getActionConfig(artifact.action)

  return (
    <div className="space-y-3 p-3 bg-card border border-border/60 rounded-lg shadow-sm">
      {/* Success indicator */}
      <div className="flex flex-col items-center justify-center py-5 space-y-3">
        <CheckCircle className="w-12 h-12 text-green-600 dark:text-green-400" />
        <div className="text-center">
          <div className="text-base font-semibold text-foreground">
            {config.label} Complete
          </div>
          <div className="text-sm text-muted-foreground mt-0.5">{artifact.message}</div>
        </div>
      </div>

      {/* Metadata */}
      <div className="bg-slate-50 dark:bg-slate-900/40 p-2.5 rounded border border-slate-200 dark:border-slate-700/50 space-y-1.5">
        <div className="text-xs text-muted-foreground">
          <strong>Execution ID:</strong> {artifact.id}
        </div>
        <div className="text-xs text-muted-foreground">
          <strong>Timestamp:</strong> {new Date(artifact.timestamp).toLocaleString()}
        </div>
      </div>

      {/* Next steps */}
      <div className="space-y-1.5">
        <button
          onClick={onClose}
          className="w-full bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white text-sm font-medium py-2 rounded transition"
        >
          Start New Workflow
        </button>
        <button
          onClick={onClose}
          className="w-full border border-border/50 hover:bg-slate-50 dark:border-border/40 dark:hover:bg-slate-900/50 text-foreground text-sm font-medium py-2 rounded transition"
        >
          Close
        </button>
      </div>
    </div>
  )
}

export default InlineWorkflowRail
