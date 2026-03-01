import { Clock, Activity, AlertCircle, ArrowRight } from "lucide-react"

type StudyStatus = "draft" | "active" | "review"

interface StudyCardProps {
    title: string
    status: StudyStatus
    phase: string
    updated: string
    standards?: string[]
}

const statusConfig = {
    draft: { icon: Clock, color: "text-muted-foreground", bg: "bg-muted" },
    active: { icon: Activity, color: "text-blue-600", bg: "bg-blue-500/10" },
    review: { icon: AlertCircle, color: "text-amber-600", bg: "bg-amber-500/10" },
} as const

/**
 * Study Card Component
 * Displays a study summary with status indicator.
 * Used in Evidence Center recent studies list.
 */
export function StudyCard({
    title,
    status,
    phase,
    updated,
    standards
}: StudyCardProps) {
    const { icon: StatusIcon, color, bg } = statusConfig[status]

    return (
        <div className="flex items-center gap-4 p-4 rounded-xl border border-border bg-card hover:shadow-md transition-shadow cursor-pointer group">
            <div className={`h-10 w-10 rounded-lg ${bg} flex items-center justify-center`}>
                <StatusIcon className={`h-5 w-5 ${color}`} />
            </div>
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                    <h4 className="text-sm font-semibold text-foreground truncate group-hover:text-primary transition-colors">{title}</h4>
                    {standards && standards.length > 0 && (
                        <div className="flex gap-1 flex-shrink-0">
                            {standards.map((s, idx) => (
                                <span key={idx} className="px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-600 border border-indigo-500/20 text-[8px] font-black uppercase tracking-tighter">
                                    {s}
                                </span>
                            ))}
                        </div>
                    )}
                </div>
                <p className="text-xs text-muted-foreground mt-1">{phase} • Updated {updated}</p>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
    )
}
