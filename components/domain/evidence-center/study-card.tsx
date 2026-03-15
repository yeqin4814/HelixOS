import { Clock, Activity, AlertCircle, ArrowRight, CheckCircle2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { motion } from "framer-motion"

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
    draft: { icon: Clock, color: "text-muted-foreground", bg: "bg-muted/30", label: "Protocol Draft" },
    active: { icon: Activity, color: "text-emerald-600", bg: "bg-emerald-500/10", label: "Live Emulation" },
    review: { icon: AlertCircle, color: "text-amber-600", bg: "bg-amber-500/10", label: "Peer Review" },
    completed: { icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-500/10", label: "CSR Locked" },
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
        <motion.div
            layout
            onClick={onClick}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.01, y: -2 }}
            whileActive={{ scale: 0.99 }}
            className={cn(
                "flex items-center gap-6 p-6 rounded-[2rem] border transition-all duration-500 cursor-pointer group relative overflow-hidden",
                active
                    ? "bg-card/80 backdrop-blur-xl border-primary/30 shadow-premium z-10"
                    : "bg-card/40 backdrop-blur-sm border-black/5 dark:border-white/5 hover:border-black/10 hover:shadow-premium-subtle"
            )}
        >
            {active && (
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -mr-16 -mt-16 animate-pulse" />
            )}

            <div className={cn(
                "h-14 w-14 rounded-2xl flex items-center justify-center border transition-all duration-500 relative z-10",
                bg, "border-black/5 dark:border-white/5 group-hover:scale-110 group-hover:rotate-3",
                active && "border-primary/20 shadow-inner"
            )}>
                <StatusIcon className={cn("h-7 w-7 transition-colors duration-500 shadow-sm", color)} />
            </div>

            <div className="flex-1 min-w-0 relative z-10">
                <div className="flex items-center gap-4">
                    <h4 className="text-base font-black text-foreground truncate group-hover:text-primary transition-colors tracking-tighter leading-none italic uppercase">
                        {title}
                    </h4>
                    {standards && standards.length > 0 && (
                        <div className="flex gap-1.5 flex-shrink-0">
                            {standards.map((s, idx) => (
                                <span key={idx} className="px-2.5 py-0.5 rounded-lg bg-secondary/50 text-[9px] font-black text-muted-foreground border border-black/5 uppercase tracking-[0.2em] shadow-sm">
                                    {s}
                                </span>
                            ))}
                        </div>
                    )}
                </div>
                <div className="flex items-center gap-3 mt-2">
                    <span className="text-[10px] font-black text-primary/70 uppercase tracking-[0.2em] underline decoration-primary/20 decoration-2 underline-offset-2">{phase}</span>
                    <span className="h-1 w-1 rounded-full bg-muted-foreground/20" />
                    <span className="text-[10px] font-black text-muted-foreground/40 uppercase tracking-[0.1em] italic">Updated {updated}</span>
                    <span className="h-1 w-1 rounded-full bg-muted-foreground/20" />
                    <span className={cn("text-[9px] font-black uppercase tracking-[0.15em]", color)}>{config.label}</span>
                </div>
            </div>

            <div className={cn(
                "flex h-12 w-12 items-center justify-center rounded-2xl transition-all duration-500 relative z-10",
                active 
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" 
                    : "bg-secondary/50 text-muted-foreground/40 group-hover:bg-primary group-hover:text-primary-foreground group-hover:shadow-lg group-hover:shadow-primary/20 group-hover:scale-110"
            )}>
                <ArrowRight className="h-6 w-6 group-hover:translate-x-1 transition-transform" />
            </div>
        </motion.div>
    )
}
