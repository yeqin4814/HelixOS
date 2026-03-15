"use client"

import { motion } from "framer-motion"
import { Activity, ShieldCheck, AlertCircle, Database, Search } from "lucide-react"
import { cn } from "@/lib/utils"

export function QualityDrill({ data }: { data?: any }) {
  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/10 flex flex-col gap-1">
          <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600/60">Trust Index</span>
          <span className="text-2xl font-black text-emerald-600">98.2%</span>
          <div className="flex items-center gap-1 text-[10px] text-emerald-500 font-bold">
            <ShieldCheck className="h-3 w-3" />
            +0.4% from yesterday
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/10 flex flex-col gap-1">
          <span className="text-[10px] font-black uppercase tracking-widest text-amber-600/60">Model Drift</span>
          <span className="text-2xl font-black text-amber-600">Low</span>
          <div className="flex items-center gap-1 text-[10px] text-amber-500 font-bold">
            <Activity className="h-3 w-3" />
            Stable via Watchman
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-blue-500/5 border border-blue-500/10 flex flex-col gap-1">
          <span className="text-[10px] font-black uppercase tracking-widest text-blue-600/60">Data Freshness</span>
          <span className="text-2xl font-black text-blue-600">4.2m</span>
          <div className="flex items-center gap-1 text-[10px] text-blue-500 font-bold">
            <Database className="h-3 w-3" />
            Active Swarm Scan
          </div>
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="px-5 py-3 bg-muted/30 border-b border-border flex items-center justify-between">
          <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Active Remediation Feed</span>
          <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
        </div>
        <div className="divide-y divide-border/50">
          {[
            { tag: "Schema", msg: "Ambiguous null mapping in OMOP clinical_event", status: "resolving" },
            { tag: "Concept", msg: "Mapping LOINC 80350-2 to Snomed 123901", status: "completed" },
            { tag: "Policy", msg: "Reviewing PII exposure in batch mapping log", status: "flagged" },
          ].map((item, i) => (
            <div key={i} className="px-5 py-4 flex items-center gap-4 hover:bg-muted/10 transition-colors">
              <span className={cn(
                "px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest",
                item.status === 'resolving' ? "bg-blue-500/10 text-blue-500" :
                item.status === 'flagged' ? "bg-amber-500/10 text-amber-500" :
                "bg-emerald-500/10 text-emerald-500"
              )}>
                {item.tag}
              </span>
              <span className="flex-1 text-xs font-medium text-foreground">{item.msg}</span>
              <Search className="h-3.5 w-3.5 text-muted-foreground/30 hover:text-foreground cursor-pointer transition-colors" />
            </div>
          ))}
        </div>
      </div>

      <button className="w-full py-3 rounded-xl bg-teal-500 text-white text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-teal-500/30 hover:shadow-teal-500/50 transition-all active:scale-[0.98]">
        Download Full Quality Audit
      </button>
    </div>
  )
}
