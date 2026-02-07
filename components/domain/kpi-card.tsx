import { cn } from "@/lib/utils"
import { LucideIcon } from "lucide-react"

interface KPICardProps {
    title: string
    value: string | number
    trend?: string
    trendUp?: boolean
    icon: LucideIcon
    className?: string
}

export function KPICard({ title, value, trend, trendUp, icon: Icon, className }: KPICardProps) {
    return (
        <div className={cn(
            "group relative rounded-xl border border-border bg-card p-6 shadow-sm transition-all duration-300 hover:shadow-md hover:border-primary/20 overflow-hidden",
            "before:absolute before:inset-0 before:bg-gradient-to-br before:from-transparent before:to-muted/30 before:opacity-0 hover:before:opacity-100 before:transition-opacity",
            className
        )}>
            <div className="relative flex items-center justify-between pb-3">
                <h3 className="text-sm font-medium text-muted-foreground group-hover:text-primary/80 transition-colors">{title}</h3>
                <div className="p-2 rounded-lg bg-primary/5 text-primary/70 ring-1 ring-primary/10 group-hover:bg-primary/10 group-hover:text-primary group-hover:ring-primary/20 transition-all">
                    <Icon className="h-4 w-4" />
                </div>
            </div>
            <div className="relative flex items-end justify-between">
                <div className="text-2xl font-bold font-heading text-card-foreground tracking-tight">{value}</div>
                {trend && (
                    <div
                        className={cn(
                            "flex items-center text-xs font-semibold px-2 py-0.5 rounded-full bg-background/50 border",
                            trendUp
                                ? "text-emerald-600 border-emerald-200/50 bg-emerald-50/50 dark:bg-emerald-900/20 dark:border-emerald-800/30"
                                : "text-destructive border-destructive/20 bg-destructive/5"
                        )}
                    >
                        {trend}
                    </div>
                )}
            </div>
        </div>
    )
}
