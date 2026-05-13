import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface MetricCardProps {
  label: string
  value: string
  sublabel: string
  icon: LucideIcon
  tone: "rose" | "amber" | "sky"
}

export function MetricCard({ label, value, sublabel, icon: Icon, tone }: MetricCardProps) {
  const toneClass = {
    rose: "from-rose-100 to-rose-50 text-rose-900 dark:from-rose-500/22 dark:to-rose-800/12 dark:text-rose-100",
    amber: "from-amber-100 to-amber-50 text-amber-900 dark:from-amber-400/22 dark:to-amber-800/12 dark:text-amber-100",
    sky: "from-sky-100 to-sky-50 text-sky-900 dark:from-sky-400/22 dark:to-sky-800/12 dark:text-sky-100",
  }[tone]

  return (
    <div className={cn("min-w-[130px] rounded-[20px] border border-white/40 bg-gradient-to-br px-4 py-3 dark:border-white/10", toneClass)}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-[10px] font-black uppercase tracking-[0.22em]">{label}</p>
        <Icon className="h-4 w-4" />
      </div>
      <div className="mt-3 flex items-end gap-2">
        <span className="text-2xl font-black tracking-tight">{value}</span>
        <span className="pb-1 text-[10px] font-black uppercase tracking-[0.18em] text-current/60">{sublabel}</span>
      </div>
    </div>
  )
}
