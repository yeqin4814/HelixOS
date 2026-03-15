"use client"

import { Key, ShieldCheck, Clock, Check, X, ShieldAlert } from "lucide-react"
import { cn } from "@/lib/utils"

export function AccessProvisioning() {
    return (
        <div className="h-full flex flex-col pt-4">
            <div className="mb-6 px-4">
                <h2 className="text-xl font-black font-heading tracking-tight flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 shadow-[0_0_15px_rgba(245,158,11,0.1)]">
                        <Key className="h-6 w-6 text-amber-500" />
                    </div>
                    <span className="uppercase tracking-wider">Access Provisioning</span>
                </h2>
                <p className="text-xs text-muted-foreground/60 font-bold uppercase tracking-tight mt-2 flex items-center gap-2">
                    <ShieldAlert className="h-3 w-3" />
                    Review and authorize escalated data access requests
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-4 overflow-y-auto">
                <AccessRequestCard
                    user="Michael Chang"
                    role="Data Scientist"
                    asset="Raw Financials Q3 (Tier 1)"
                    reason="Training specialized ML forecasting model for Q4 predictive analytics."
                    duration="TEMPORARY (30 DAYS)"
                    riskLevel="High"
                />
                <AccessRequestCard
                    user="Sarah Jenkins"
                    role="Marketing Analyst"
                    asset="Customer Demographics (PII-Masked)"
                    reason="Campaign demographic targeting analysis."
                    duration="PERMANENT"
                    riskLevel="Low"
                />
            </div>
        </div>
    )
}

function AccessRequestCard({ user, role, asset, reason, duration, riskLevel }: any) {
    const isHighRisk = riskLevel === "High"

    return (
        <div className={cn(
            "flex flex-col rounded-2xl border backdrop-blur-md shadow-premium transition-all duration-300 p-6 group",
            isHighRisk 
                ? 'bg-amber-500/5 border-amber-500/20 hover:bg-amber-500/10' 
                : 'bg-card/40 border-border/50 hover:border-primary/30 hover:bg-card/60'
        )}>
            <div className="flex items-start justify-between mb-6">
                <div>
                    <h3 className="text-base font-black text-foreground uppercase tracking-tight">{user}</h3>
                    <p className="text-[10px] font-bold text-muted-foreground/50 uppercase tracking-widest">{role}</p>
                </div>
                {isHighRisk ? (
                    <div className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[9px] font-black uppercase tracking-widest border border-amber-500/30 animate-pulse">High Risk</div>
                ) : (
                    <div className="px-3 py-1 rounded-full bg-muted text-muted-foreground/60 text-[9px] font-black uppercase tracking-widest border border-border/50">Low Risk</div>
                )}
            </div>

            <div className="mb-6 bg-background/20 rounded-xl p-4 border border-border/30">
                <div className="text-[9px] font-black text-muted-foreground/40 uppercase tracking-widest mb-2">Requested Asset</div>
                <div className="flex items-center gap-2 text-sm font-bold text-foreground/90 uppercase tracking-tight">
                    <ShieldCheck className={cn("h-4 w-4", isHighRisk ? 'text-amber-500' : 'text-primary/40')} />
                    {asset}
                </div>
            </div>

            <div className="mb-6 flex-1">
                <div className="text-[9px] font-black text-muted-foreground/40 uppercase tracking-widest mb-2">Business Justification</div>
                <p className="text-xs text-muted-foreground/80 leading-relaxed italic border-l-2 border-primary/20 pl-4 font-medium">"{reason}"</p>
            </div>

            <div className="flex items-center gap-2 text-[10px] font-black text-foreground/40 uppercase tracking-widest mb-6 bg-muted/30 w-fit px-3 py-1 rounded-lg border border-border/50">
                <Clock className="h-3 w-3" />
                {duration}
            </div>

            <div className="grid grid-cols-2 gap-4 mt-auto">
                <button className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 bg-muted/40 hover:bg-rose-500/10 hover:text-rose-500 border border-border/50 transition-all hover:scale-[1.02]">
                    <X className="h-3.5 w-3.5" />
                    Deny
                </button>
                <button className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-[10px] font-black uppercase tracking-widest text-white bg-primary hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 hover:scale-[1.02]">
                    <Check className="h-3.5 w-3.5" />
                    Approve
                </button>
            </div>
        </div>
    )
}
