import React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

interface PhaseHeaderProps {
  phase: "sense" | "decide" | "action"
  phaseNumber: 1 | 2 | 3
  onPrevious?: () => void
  onNext?: () => void
  canPrevious?: boolean
  canNext?: boolean
}

const PHASE_LABELS = {
  sense: { title: "SENSE", description: "Which data gaps matter most?" },
  decide: { title: "DECIDE", description: "What should we do about this?" },
  action: { title: "ACTION", description: "Execute the decision" },
}

export function PhaseHeader({
  phase,
  phaseNumber,
  onPrevious,
  onNext,
  canPrevious = true,
  canNext = true,
}: PhaseHeaderProps) {
  const label = PHASE_LABELS[phase]

  return (
    <div className="border-b border-border bg-background px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Phase {phaseNumber} of 3
          </div>
          <h1 className="mt-1 text-2xl font-semibold text-foreground">
            {label.title}
          </h1>
          <p className="text-sm text-muted-foreground">{label.description}</p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onPrevious}
            disabled={!canPrevious}
            className="rounded-md border border-border bg-muted/40 p-2 text-muted-foreground disabled:opacity-30"
            title="Previous phase"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onNext}
            disabled={!canNext}
            className="rounded-md border border-border bg-muted/40 p-2 text-muted-foreground disabled:opacity-30"
            title="Next phase"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
