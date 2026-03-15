"use client"

import { motion } from "framer-motion"
import { Lock, ShieldCheck, UserMinus, Key, FileText, Fingerprint, ShieldAlert } from "lucide-react"
import { cn } from "@/lib/utils"

/**
 * AccessDrill — Specialized view for Identity & Permission Management
 */
export function AccessDrill({ data }: { data?: any }) {
  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      
      {/* Access Health Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded-2xl bg-rose-500/5 border border-rose-500/10 flex flex-col gap-3">
            <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-widest text-rose-600/60">Privileged Entitlements</span>
                <ShieldAlert className="h-4 w-4 text-rose-500" />
            </div>
            <div className="flex items-end gap-2">
                <span className="text-2xl font-black text-rose-600">42</span>
                <span className="text-[10px] text-rose-500/50 font-bold mb-1 uppercase tracking-tight">+2 from last audit</span>
            </div>
            <div className="flex gap-1">
                {[1, 2, 3, 4, 5, 6, 7].map(i => (
                    <div key={i} className={cn("h-1 w-full rounded-full", i > 5 ? "bg-rose-500/20" : "bg-rose-500")} />
                ))}
            </div>
        </div>

        <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/10 flex flex-col gap-3">
            <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600/60">Auto-Provisioning</span>
                <Fingerprint className="h-4 w-4 text-emerald-500" />
            </div>
            <div className="flex items-end gap-2">
                <span className="text-2xl font-black text-emerald-600">89%</span>
                <span className="text-[10px] text-emerald-500/50 font-bold mb-1 uppercase tracking-tight">Zero-touch fulfillment</span>
            </div>
            <div className="flex gap-1">
                {[1, 2, 3, 4, 5, 6, 7].map(i => (
                    <div key={i} className={cn("h-1 w-full rounded-full", i > 6 ? "bg-emerald-500/20" : "bg-emerald-500")} />
                ))}
            </div>
        </div>
      </div>

      {/* Access Requests & Violations */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden flex flex-col">
        <div className="px-5 py-3 bg-muted/30 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-2">
                <Lock className="h-3.5 w-3.5 text-muted-foreground/60" />
                <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">High-Risk Access Events</span>
            </div>
            <div className="flex items-center gap-1.5">
                <div className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse" />
                <span className="text-[9px] font-black text-rose-500 uppercase tracking-widest">Urgent Review</span>
            </div>
        </div>
        
        <div className="divide-y divide-border/50">
          {[
            { user: "jchen@pharma.com", event: "SoD Violation: Clinical Master", risk: "critical", time: "1h ago" },
            { user: "system-auto", event: "Dormant service account rotation", risk: "low", time: "4h ago" },
            { user: "ext_vendor_01", event: "Attempted cross-region pull", risk: "high", time: "12m ago" },
          ].map((item, i) => (
            <div key={i} className="px-5 py-4 flex items-center justify-between hover:bg-muted/5 transition-colors group">
              <div className="flex flex-col gap-0.5">
                <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-foreground">{item.user}</span>
                    <span className={cn(
                        "text-[8px] font-black uppercase px-1 rounded",
                        item.risk === 'critical' ? "bg-rose-500 text-white" :
                        item.risk === 'high' ? "bg-amber-500/20 text-amber-600" :
                        "bg-slate-500/10 text-slate-500"
                    )}>
                        {item.risk}
                    </span>
                </div>
                <span className="text-[10px] text-muted-foreground font-medium">{item.event}</span>
              </div>
              <span className="text-[9px] font-mono text-muted-foreground/40">{item.time}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button className="flex items-center justify-center gap-2 py-3 rounded-xl bg-card border border-border text-[10px] font-black uppercase tracking-widest hover:bg-muted transition-all">
          <FileText className="h-3.5 w-3.5" />
          Access Log
        </button>
        <button className="flex items-center justify-center gap-2 py-3 rounded-xl bg-rose-600 text-white text-[10px] font-black uppercase tracking-widest shadow-lg shadow-rose-600/20 hover:shadow-rose-600/40 transition-all">
          <UserMinus className="h-3.5 w-3.5" />
          Revoke All Stale
        </button>
      </div>
    </div>
  )
}
