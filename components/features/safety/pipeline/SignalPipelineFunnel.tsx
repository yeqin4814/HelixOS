"use client"

import { cn } from "@/lib/utils"
import { type PipelineStageCount } from "../types"

interface SignalPipelineFunnelProps {
  stages: PipelineStageCount[]
  activeState?: string
  onStageClick: (state: string | undefined) => void
}

export function SignalPipelineFunnel({ stages, activeState, onStageClick }: SignalPipelineFunnelProps) {
  const total = stages.reduce((sum, s) => sum + s.count, 0)

  return (
    <div className="flex flex-wrap items-center gap-1">
      <button
        type="button"
        onClick={() => onStageClick(undefined)}
        className={cn(
          "rounded-full px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.2em] transition-all",
          !activeState
            ? "bg-stone-100 text-stone-950"
            : "bg-white/[0.04] text-stone-400 hover:bg-white/[0.07] hover:text-stone-200",
        )}
      >
        All · {total}
      </button>

      {stages.map((stage, i) => {
        const isActive = activeState === stage.state
        const isLast = i === stages.length - 1

        return (
          <div key={stage.state} className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onStageClick(isActive ? undefined : stage.state)}
              className={cn(
                "rounded-full px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.2em] transition-all",
                isActive
                  ? "bg-stone-100 text-stone-950 shadow-[0_6px_20px_-8px_rgba(255,255,255,0.5)]"
                  : "bg-white/[0.04] text-stone-400 hover:bg-white/[0.07] hover:text-stone-200",
                stage.state === "candidate" && "text-rose-300",
                stage.state === "in_review" && "text-amber-300",
                stage.state === "monitor" && "text-sky-300",
                stage.state === "confirmed" && "text-emerald-300",
                isActive && "text-stone-950",
              )}
            >
              {stage.label}
              <span
                className={cn(
                  "ml-1.5",
                  isActive ? "text-stone-700" : "opacity-60",
                )}
              >
                ({stage.count})
              </span>
            </button>

            {!isLast && (
              <span className="text-[10px] text-stone-700">→</span>
            )}
          </div>
        )
      })}
    </div>
  )
}
