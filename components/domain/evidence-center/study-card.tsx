import { Clock, Activity, AlertCircle, ArrowRight, CheckCircle2 } from "lucide-react"
import { cn } from "@/lib/utils"

type StudyStatus = "draft" | "active" | "review" | "completed"

interface StudyCardProps {
    title: string
    status: StudyStatus
    phase: string
    updated: string
    standards?: string[]
    active?: boolean
    onClick?: () => void
}

const statusConfig = {
    draft: { icon: Clock, color: "text-muted-foreground", bg: "bg-muted/30" },
    active: { icon: Activity, color: "text-emerald-600", bg: "bg-emerald-50" },
    review: { icon: AlertCircle, color: "text-amber-600", bg: "bg-amber-50" },
    completed: { icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-100/50" },
} as const

export function StudyCard({
    title,
    status,
    phase,
    updated,
    standards,
    active,
    onClick
}: StudyCardProps) {
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.draft
    const { icon: StatusIcon, color, bg } = config

    return (
        <div
            onClick={onClick}
            className={cn(
                "flex items-center gap-4 p-4 rounded-xl border transition-all cursor-pointer group shadow-sm",
                active
                    ? "bg-indigo-50 border-indigo-200 ring-1 ring-indigo-200"
                    : "bg-card border-border hover:border-indigo-100 hover:shadow-lg"
            )}
        >
            <div className={`h-10 w-10 rounded-lg ${bg} flex items-center justify-center border border-black/5`}>
                <StatusIcon className={`h-5 w-5 ${color}`} />
            </div>
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-foreground truncate group-hover:text-indigo-600 transition-colors tracking-tight">{title}</h4>
                    {standards && standards.length > 0 && (
                        <div className="flex gap-1 flex-shrink-0">
                            {standards.map((s, idx) => (
                                <span key={idx} className="px-1.5 py-0.5 rounded bg-muted/30 text-muted-foreground border border-border text-[8px] font-black uppercase tracking-tighter shadow-sm">
                                    {s}
                                </span>
                            ))}
                        </div>
                    )}
                </div>
                <p className="text-[10px] font-bold text-muted-foreground mt-1 uppercase tracking-wider">{phase} • Updated {updated}</p>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground/70 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
        </div>
    )
}
