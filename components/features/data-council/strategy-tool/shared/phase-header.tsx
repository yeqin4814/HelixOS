import React from "react"

interface PhaseHeaderProps {
  phase: "sense" | "decide" | "action"
}

const PHASE_LABELS = {
  sense: { description: "" },
  decide: { description: "" },
  action: { description: "" },
}

export function PhaseHeader({ phase }: PhaseHeaderProps) {
  const label = PHASE_LABELS[phase]

  return (
    <div className="bg-background px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          {label.description && (
            <p className="text-sm text-muted-foreground">{label.description}</p>
          )}
        </div>
      </div>
    </div>
  )
}
