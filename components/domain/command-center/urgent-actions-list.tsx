"use client"

import { CheckCircle2, ChevronRight, Bell } from "lucide-react"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"
import { useMarketplaceIssues } from "@/components/domain/marketplace/marketplace-context"

export function UrgentActionsList() {
    const issues = useMarketplaceIssues()

    return (
        <div className="h-full flex flex-col overflow-hidden">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-destructive/10 text-destructive">
                        <Bell className="h-5 w-5" />
                    </div>
                    <h3 className="font-heading font-bold text-lg tracking-tight uppercase text-destructive/80">
                        Global Pulse Alerts
                    </h3>
                </div>
                <div className="flex h-6 w-12 items-center justify-center rounded-full bg-destructive/10 border border-destructive/20 text-[10px] font-bold text-destructive">
                    LIVE
                </div>
            </div>

            <div className="space-y-3 overflow-y-auto no-scrollbar flex-1 pr-1">
                {issues.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-40 text-muted-foreground space-y-4">
                        <CheckCircle2 className="h-12 w-12 opacity-20" />
                        <p className="text-sm font-medium">All systems nominal.</p>
                    </div>
                )}
                {issues.map((issue, i) => (
                    <motion.div
                        key={issue.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6 + (i * 0.05) }}
                        className="group flex items-start gap-4 p-4 rounded-xl bg-background/40 border border-border/40 hover:bg-muted/40 transition-all hover:scale-[1.02] cursor-pointer"
                    >
                        <div className={cn(
                            "mt-1 rotate-45 h-2 w-2 rounded-[2px]",
                            issue.sev === "Sev1" ? "bg-destructive shadow-[0_0_8px_rgba(239,68,68,0.5)]" :
                                issue.sev === "Sev2" ? "bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]" : "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"
                        )} />
                        <div className="flex-1">
                            <h4 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors leading-tight">
                                {issue.title}
                            </h4>
                            <div className="flex items-center gap-3 mt-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/60">
                                <span className="text-primary/70">{issue.id}</span>
                                <span className="h-1 w-1 rounded-full bg-border" />
                                <span>{issue.domain}</span>
                                <span className="h-1 w-1 rounded-full bg-border" />
                                <span>{issue.time}</span>
                            </div>
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground/30 group-hover:text-primary transition-colors self-center" />
                    </motion.div>
                ))}
            </div>
        </div>
    )
}
