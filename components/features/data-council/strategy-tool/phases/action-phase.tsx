import React, { useState } from "react"
import { CheckCircle, Clock, AlertCircle, RefreshCw } from "lucide-react"
import type { StrategyToolState, ExecutionArtifact } from "../types"
import { recordStrategyDispositionAction } from "@/lib/actions/data-strategy-actions"

interface ActionPhaseProps {
  state: StrategyToolState
  onExecutionComplete?: (artifact: ExecutionArtifact) => void
}

/**
 * ACTION Phase: Execution flows
 * - Slice 4.1: Execution flow timeline (action-specific steps)
 * - Slice 4.2: Backend execution with artifact recording
 * - Slice 4.3: Post-action success confirmation
 */

// Slice 4.1: Execution flow timeline — displays action-specific steps
function ExecutionTimeline({ action, need }: { action: string; need: { ta: string; useCase: string } }) {
  const timelineSteps = {
    reuse: [
      { label: "Locate Asset", desc: "Search portfolio for matching dataset" },
      { label: "Verify Fit", desc: "Cross-check FFP against use case" },
      { label: "Request Access", desc: "Generate access request to owning team" },
      { label: "Confirm Receipt", desc: "Asset integration initiated" },
    ],
    source: [
      { label: "Create RFP", desc: "Launch data acquisition request" },
      { label: "Vendor Outreach", desc: "Contact potential data partners" },
      { label: "Negotiate Terms", desc: "Finalize licensing and SLAs" },
      { label: "Onboard Asset", desc: "Import data to portfolio" },
    ],
    defer: [
      { label: "Archive Need", desc: "Mark as reviewed, low priority" },
      { label: "Schedule Review", desc: "Revisit in 30 days" },
      { label: "Monitor Signals", desc: "Alert if demand spikes" },
      { label: "Complete", desc: "Deferred successfully" },
    ],
    monitor: [
      { label: "Set Watchers", desc: "Monitor for new demand signals" },
      { label: "Track Coverage", desc: "Watch for emerging assets" },
      { label: "Quarterly Review", desc: "Re-score in 90 days" },
      { label: "Escalate If Needed", desc: "Promote to source if demand rises" },
    ],
  }

  const steps = timelineSteps[action as keyof typeof timelineSteps] || timelineSteps.monitor

  return (
    <div className="space-y-4">
      {steps.map((step, i) => (
        <div key={i} className="flex gap-4">
          <div className="flex flex-col items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-primary bg-primary/10 text-xs font-bold text-primary">
              {i + 1}
            </div>
            {i < steps.length - 1 && <div className="h-6 w-0.5 bg-border" />}
          </div>
          <div className="flex-1 pb-4">
            <div className="font-semibold text-foreground">{step.label}</div>
            <div className="text-xs text-muted-foreground">{step.desc}</div>
          </div>
        </div>
      ))}
    </div>
  )
}

export function ActionPhase({ state, onExecutionComplete }: ActionPhaseProps) {
  const [isExecuting, setIsExecuting] = useState(false)
  const [executionStatus, setExecutionStatus] = useState<"idle" | "in-progress" | "success" | "error">("idle")
  const [successArtifact, setSuccessArtifact] = useState<ExecutionArtifact | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // Extract values once at component level for TypeScript narrowing
  const selectedNeed = state.selectedNeed
  const decision = state.decision

  // Guard: need and decision required
  if (!selectedNeed) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">
            No need selected. Complete SENSE → DECIDE first.
          </p>
        </div>
      </div>
    )
  }

  if (!decision) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">
            Complete the DECIDE phase first to see execution options.
          </p>
        </div>
      </div>
    )
  }

  // Slice 4.2: Backend execution via recordStrategyDispositionAction
  const handleExecute = async () => {
    setIsExecuting(true)
    setExecutionStatus("in-progress")
    setErrorMessage(null)

    try {
      // Call backend server action to record disposition
      const result = await recordStrategyDispositionAction({
        needKey: `${selectedNeed.ta}:${selectedNeed.useCase}`,
        ta: selectedNeed.ta,
        useCase: selectedNeed.useCase,
        action: decision.action as "reuse" | "source" | "defer" | "monitor",
        rationale: state.recommendation?.rationale || undefined,
      })

      // Create artifact for display
      const artifact: ExecutionArtifact = {
        id: `exec-${Date.now()}`,
        needKey: `${selectedNeed.ta}:${selectedNeed.useCase}`,
        action: decision.action as "reuse" | "source" | "defer" | "monitor",
        createdAt: new Date().toISOString(),
        status: "pending",
      }

      setSuccessArtifact(artifact)
      setExecutionStatus("success")
      
      if (onExecutionComplete) {
        onExecutionComplete(artifact)
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error occurred"
      setErrorMessage(message)
      setExecutionStatus("error")
    } finally {
      setIsExecuting(false)
    }
  }

  // Slice 4.3: Post-action success confirmation
  if (executionStatus === "success" && successArtifact) {
    return (
      <div className="flex-1 space-y-6 p-6" data-testid="action-phase">
        {/* Success banner */}
        <div className="rounded-lg border border-green-200 bg-green-50 p-6 dark:border-green-900/30 dark:bg-green-900/10" data-testid="success-banner">
          <div className="flex items-start gap-4">
            <CheckCircle className="h-6 w-6 flex-shrink-0 text-green-600 dark:text-green-400" />
            <div>
              <h3 className="font-semibold text-green-900 dark:text-green-100">
                Action Executed Successfully
              </h3>
              <p className="mt-1 text-sm text-green-800 dark:text-green-200">
                Your decision has been recorded and execution initiated.
              </p>
            </div>
          </div>
        </div>

        {/* Execution details */}
        <div className="rounded-lg border border-border/40 bg-muted/30 p-6" data-testid="artifact-card">
          <h4 className="font-semibold text-foreground">Execution Details</h4>
          <div className="mt-4 space-y-3">
            <div className="flex justify-between border-b border-border/20 pb-2">
              <span className="text-sm text-muted-foreground">Need</span>
              <span className="text-sm font-medium text-foreground" data-testid="review-need">
                {selectedNeed.ta} / {selectedNeed.useCase}
              </span>
            </div>
            <div className="flex justify-between border-b border-border/20 pb-2">
              <span className="text-sm text-muted-foreground">Decision</span>
              <span className="text-sm font-medium text-foreground capitalize" data-testid="review-action">{decision.action}</span>
            </div>
            <div className="flex justify-between border-b border-border/20 pb-2">
              <span className="text-sm text-muted-foreground">Execution ID</span>
              <span className="text-xs font-mono text-muted-foreground" data-testid="artifact-id">{successArtifact.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Timestamp</span>
              <span className="text-xs text-muted-foreground" data-testid="artifact-timestamp">{new Date(successArtifact.createdAt).toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Next steps */}
        <div className="rounded-lg border border-border/40 bg-blue-50 p-6 dark:bg-blue-900/10" data-testid="next-steps">
          <div className="flex gap-3">
            <Clock className="h-5 w-5 flex-shrink-0 text-blue-600 dark:text-blue-400 mt-0.5" />
            <div>
              <h4 className="font-semibold text-foreground">What Happens Next</h4>
              <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                <li>• Execution workflow initiated in background</li>
                <li>• You'll receive email updates on progress</li>
                <li>• Track status in Mission Control dashboard</li>
                <li>• Cross-team requests have been routed</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Close button */}
        <div className="flex gap-3 border-t border-border pt-6">
          <button
            onClick={() => {
              // Reset to start new workflow
              window.location.href = "/data-strategy?tool=strategy&phase=sense"
            }}
            className="flex-1 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Start New Workflow
          </button>
          <button
            onClick={() => {
              // Go to mission control to track
              window.location.href = "/command-center"
            }}
            className="flex-1 rounded-md bg-muted px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-muted/80 transition-colors"
          >
            Track in Mission Control
          </button>
        </div>
      </div>
    )
  }

  // Error state
  if (executionStatus === "error") {
    return (
      <div className="flex-1 space-y-6 p-6">
        <div className="rounded-lg border border-red-200 bg-red-50 p-6 dark:border-red-900/30 dark:bg-red-900/10">
          <div className="flex items-start gap-4">
            <AlertCircle className="h-6 w-6 flex-shrink-0 text-red-600 dark:text-red-400" />
            <div>
              <h3 className="font-semibold text-red-900 dark:text-red-100">
                Execution Failed
              </h3>
              <p className="mt-1 text-sm text-red-800 dark:text-red-200">
                {errorMessage || "An error occurred while recording your decision."}
              </p>
            </div>
          </div>
        </div>

        <div className="flex gap-3 border-t border-border pt-6">
          <button
            onClick={() => {
              setExecutionStatus("idle")
              setErrorMessage(null)
            }}
            className="flex-1 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Try Again
          </button>
          <button
            onClick={() => {
              window.location.href = "/data-strategy?tool=strategy&phase=decide"
            }}
            className="flex-1 rounded-md bg-muted px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-muted/80 transition-colors"
          >
            Back to Decision
          </button>
        </div>
      </div>
    )
  }

  // Normal execution flow (in-progress or idle)
  return (
    <div className="flex-1 space-y-6 p-6">
      {/* Slice 4.1: Execution flow timeline */}
      <div className="rounded-lg border border-border/40 bg-blue-50 p-6 dark:bg-blue-900/10">
        <h3 className="text-sm font-semibold text-muted-foreground">
          Execution Timeline
        </h3>
        <div className="mt-4">
          <ExecutionTimeline action={decision.action} need={selectedNeed} />
        </div>
      </div>

      {/* Confirmation section */}
      <div className="rounded-lg border border-border/40 bg-amber-50 p-6 dark:bg-amber-900/10">
        <h3 className="text-sm font-semibold text-muted-foreground">
          Review & Confirm
        </h3>
        <div className="mt-4 space-y-3">
          <div className="text-sm">
            <span className="text-muted-foreground">You're about to execute: </span>
            <span className="font-semibold text-foreground capitalize">{decision.action}</span>
          </div>
          <div className="text-sm">
            <span className="text-muted-foreground">For: </span>
            <span className="font-semibold text-foreground">
              {selectedNeed.ta} / {selectedNeed.useCase}
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            This action will be logged, cross-team notifications sent, and workflows initiated.
          </p>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex gap-3 border-t border-border pt-6">
        <button
          disabled={isExecuting}
          onClick={() => {
            window.history.back()
          }}
          className="flex-1 rounded-md bg-muted px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-muted/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Cancel
        </button>
        <button
          disabled={isExecuting}
          onClick={handleExecute}
          className="flex-1 rounded-md bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isExecuting && <RefreshCw className="h-4 w-4 animate-spin" />}
          {isExecuting ? "Executing..." : "Execute & Record"}
        </button>
      </div>
    </div>
  )
}
