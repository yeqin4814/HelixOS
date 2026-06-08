import { cn } from "@/lib/utils"

export type PipelineStatus =
  | "materialized"
  | "running"
  | "queued"
  | "failed"
  | "draft"
  | "stale"
  | "idle"

type PipelineStatusBadgeProps = {
  status: PipelineStatus
  className?: string
}

const STATUS_STYLE: Record<PipelineStatus, string> = {
  materialized: "border-emerald-300 bg-emerald-50 text-emerald-700",
  running: "border-blue-300 bg-blue-50 text-blue-700",
  queued: "border-amber-300 bg-amber-50 text-amber-700",
  failed: "border-rose-300 bg-rose-50 text-rose-700",
  draft: "border-slate-300 bg-slate-50 text-slate-700",
  stale: "border-orange-300 bg-orange-50 text-orange-700",
  idle: "border-zinc-300 bg-zinc-50 text-zinc-700",
}

export function PipelineStatusBadge({ status, className }: PipelineStatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
        STATUS_STYLE[status],
        className
      )}
    >
      {status}
    </span>
  )
}
