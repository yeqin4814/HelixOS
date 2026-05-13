"use client"

/**
 * AgentWorkflowStepper — Elicit-inspired pipeline progress strip.
 *
 * Translates Elicit's step-by-step research workflow (Search → Screen → Extract →
 * Synthesize) into HelixOS pharmacovigilance language. Shows where in the signal
 * review pipeline the current signal sits, and highlights the active step when
 * the agent is running.
 *
 * CopilotKit hooks:
 *   useAgent("safety-agent") — reads workflowStep and completedSteps from agent state
 */

import { CheckCircle2, Circle, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { useAgent } from "@copilotkit/react-core/v2"

interface WorkflowStep {
  id: string
  label: string
  shortLabel: string
  description: string
}

const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    id: "detect",
    label: "Detect",
    shortLabel: "Detect",
    description: "Automated signal candidate identification from FAERS import",
  },
  {
    id: "screen",
    label: "Screen",
    shortLabel: "Screen",
    description: "AI-assisted literature relevance screening with HITL review",
  },
  {
    id: "extract",
    label: "Extract",
    shortLabel: "Extract",
    description: "Structured evidence extraction from screened papers",
  },
  {
    id: "assess",
    label: "Assess",
    shortLabel: "Assess",
    description: "Citation-backed AI assessment with reviewer rationale",
  },
  {
    id: "export",
    label: "Export",
    shortLabel: "Export",
    description: "CIOMS-format report generation for regulatory submission",
  },
]

interface AgentWorkflowStepperProps {
  /** Signal-level progress — which steps have been completed for this signal */
  completedSteps?: string[]
  /** Current step at the signal level (falls back to agent state) */
  currentStep?: string
  className?: string
}

export function AgentWorkflowStepper({
  completedSteps = [],
  currentStep,
  className,
}: AgentWorkflowStepperProps) {
  const { agent } = useAgent({ agentId: "safety-agent" })
  const agentState = agent.state as Record<string, unknown> | null

  // Agent state overrides component props (live agent step wins)
  const agentStepId = agentState?.workflowStep as string | undefined
  const activeStepId = agentStepId ?? currentStep ?? "detect"

  const agentCompletedSteps = agentState?.completedSteps as string[] | undefined
  const allCompleted = agentCompletedSteps ?? completedSteps

  return (
    <div
      className={cn(
        "flex items-center gap-0 overflow-x-auto",
        className,
      )}
      role="navigation"
      aria-label="Signal review pipeline"
    >
      {WORKFLOW_STEPS.map((step, index) => {
        const isCompleted = allCompleted.includes(step.id)
        const isCurrent = activeStepId === step.id
        const isLast = index === WORKFLOW_STEPS.length - 1
        const isAgentRunningHere = isCurrent && agent.isRunning

        return (
          <div key={step.id} className="flex min-w-0 shrink-0 items-center">
            {/* Step node */}
            <div
              title={step.description}
              className={cn(
                "flex items-center gap-2 rounded-full px-3 py-1.5 transition",
                isCompleted
                  ? "border border-emerald-500/25 bg-emerald-500/10"
                  : isCurrent
                    ? "border border-amber-500/30 bg-amber-500/12"
                    : "border border-transparent",
              )}
            >
              {/* Step icon */}
              <div
                className={cn(
                  "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border",
                  isCompleted
                    ? "border-emerald-500/40 bg-emerald-500/20 text-emerald-300"
                    : isCurrent
                      ? "border-amber-500/40 bg-amber-500/20 text-amber-300"
                      : "border-white/10 bg-white/[0.04] text-stone-700",
                )}
              >
                {isCompleted ? (
                  <CheckCircle2 className="h-3 w-3" />
                ) : isAgentRunningHere ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <Circle className="h-3 w-3" />
                )}
              </div>

              {/* Step label */}
              <span
                className={cn(
                  "whitespace-nowrap text-[10px] font-black uppercase tracking-[0.2em]",
                  isCompleted
                    ? "text-emerald-400"
                    : isCurrent
                      ? "text-amber-300"
                      : "text-stone-600",
                )}
              >
                {step.shortLabel}
              </span>

              {/* Live count badge from agent state */}
              {isCurrent && Boolean(agentState?.[`${step.id}Count`]) && (
                <span className="rounded-full border border-amber-500/20 bg-amber-500/10 px-2 py-0.5 text-[9px] font-black text-amber-400">
                  {String(agentState?.[`${step.id}Count`])}
                </span>
              )}
            </div>

            {/* Connector line */}
            {!isLast && (
              <div
                className={cn(
                  "mx-1 h-px w-5 shrink-0 md:w-8",
                  isCompleted ? "bg-emerald-500/30" : "bg-white/8",
                )}
              />
            )}
          </div>
        )
      })}

      {/* Agent activity label — shows streaming step name when running */}
      {agent.isRunning && (agentState?.stepDetail as string | undefined) && (
        <div className="ml-4 flex shrink-0 items-center gap-2 rounded-full border border-amber-500/15 bg-amber-500/8 px-3 py-1">
          <span className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-amber-400" />
          <span className="text-[10px] font-black uppercase tracking-[0.18em] text-amber-300">
            {String(agentState?.stepDetail)}
          </span>
        </div>
      )}
    </div>
  )
}
