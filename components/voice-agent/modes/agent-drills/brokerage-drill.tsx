"use client"

import { motion } from "framer-motion"
import { ShoppingCart, Handshake, ShieldAlert, BarChart3, Search, CheckCircle2, Clock } from "lucide-react"
import { cn } from "@/lib/utils"

/**
 * BrokerageDrill — Specialized view for Asset Discovery & Fulfillment
 */
export function BrokerageDrill({ data }: { data?: any }) {
  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      
      {/* Brokerage Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/10 flex flex-col gap-1">
          <span className="text-[10px] font-black uppercase tracking-widest text-amber-600/60">Asset Liquidity</span>
          <span className="text-2xl font-black text-amber-600">84%</span>
          <div className="flex items-center gap-1 text-[10px] text-amber-500 font-bold">
            <BarChart3 className="h-3 w-3" />
            Active fulfillment high
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/10 flex flex-col gap-1">
          <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600/60">Negotiation Velocity</span>
          <span className="text-2xl font-black text-emerald-600">1.2h</span>
          <div className="flex items-center gap-1 text-[10px] text-emerald-500 font-bold">
            <Handshake className="h-3 w-3" />
            -15% avg latency
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-rose-500/5 border border-rose-500/10 flex flex-col gap-1">
          <span className="text-[10px] font-black uppercase tracking-widest text-rose-600/60">Leakage Risk</span>
          <span className="text-2xl font-black text-rose-600">Minimal</span>
          <div className="flex items-center gap-1 text-[10px] text-rose-500 font-bold">
            <ShieldAlert className="h-3 w-3" />
            Guardian active
          </div>
        </div>
      </div>

      {/* Pending Fulfillment Queue */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden flex flex-col">
        <div className="px-5 py-3 bg-muted/30 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-2">
                <ShoppingCart className="h-3.5 w-3.5 text-muted-foreground/60" />
                <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Pending Data Fulfillment</span>
            </div>
            <span className="text-[9px] font-bold text-amber-500 uppercase tracking-widest">4 Active requests</span>
        </div>
        
        <div className="divide-y divide-border/50">
          {[
            { asset: "Oncology EHR v3", user: "jchen@pharma.com", status: "negotiating", etr: "12m" },
            { asset: "Claims Alpha Stream", user: "system-auto", status: "provisioning", etr: "2h" },
            { asset: "HCP Engagement Logs", user: "m_davis", status: "reviewing", etr: "35m" },
          ].map((item, i) => (
            <div key={i} className="px-5 py-4 flex items-center justify-between hover:bg-muted/5 transition-colors group">
              <div className="flex flex-col gap-0.5">
                <span className="text-xs font-bold text-foreground">{item.asset}</span>
                <span className="text-[9px] text-muted-foreground font-medium uppercase tracking-tight">{item.user}</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex flex-col items-end">
                    <span className={cn(
                        "text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded",
                        item.status === 'negotiating' ? "text-amber-500 bg-amber-500/10" :
                        item.status === 'provisioning' ? "text-blue-500 bg-blue-500/10" :
                        "text-slate-500 bg-slate-500/10"
                    )}>
                        {item.status}
                    </span>
                    <span className="text-[8px] font-mono text-muted-foreground/40 mt-1 flex items-center gap-1">
                        <Clock className="h-2 w-2" /> ETR: {item.etr}
                    </span>
                </div>
                <button className="h-8 w-8 rounded-lg border border-border flex items-center justify-center hover:bg-muted transition-all opacity-0 group-hover:opacity-100">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 px-1">Top Recommended Assets</h4>
        <div className="grid grid-cols-2 gap-2">
            {["Market Scan Pro", "EHR Direct Hub"].map((asset) => (
                <div key={asset} className="p-3 rounded-xl border border-border bg-card flex items-center justify-between hover:border-amber-500/30 transition-all cursor-pointer group">
                    <span className="text-[11px] font-bold text-muted-foreground group-hover:text-foreground">{asset}</span>
                    <Search className="h-3 w-3 text-muted-foreground/30" />
                </div>
            ))}
        </div>
      </div>
    </div>
  )
}
