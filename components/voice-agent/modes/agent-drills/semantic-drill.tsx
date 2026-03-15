"use client"

import { motion } from "framer-motion"
import { BrainCircuit, Layers, History, Save, Zap, Database } from "lucide-react"
import { cn } from "@/lib/utils"

/**
 * SemanticDrill — Visualizes the Cognitive Memory Infra (Phase 2)
 * Surfacing tiers: ShortTerm, Episodic, and LongTerm.
 */
export function SemanticDrill({ data }: { data?: any }) {
  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      
      {/* Memory Tier Health */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded-2xl bg-cyan-500/5 border border-cyan-500/10 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-widest text-cyan-600/60">Episodic Buffer</span>
            <Zap className="h-3.5 w-3.5 text-cyan-500" />
          </div>
          <div className="flex flex-col">
            <span className="text-2xl font-black text-cyan-600">1.2 GB</span>
            <span className="text-[10px] text-cyan-500/70 font-bold uppercase tracking-tight">Active Session Stream</span>
          </div>
          <div className="h-1 w-full bg-cyan-500/20 rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-cyan-500"
              initial={{ width: "0%" }}
              animate={{ width: "65%" }}
              transition={{ duration: 1, delay: 0.5 }}
            />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-purple-500/5 border border-purple-500/10 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-widest text-purple-600/60">Semantic Core</span>
            <BrainCircuit className="h-3.5 w-3.5 text-purple-500" />
          </div>
          <div className="flex flex-col">
            <span className="text-2xl font-black text-purple-600">84.9k</span>
            <span className="text-[10px] text-purple-500/70 font-bold uppercase tracking-tight">Consolidated Facts</span>
          </div>
          <div className="h-1 w-full bg-purple-500/20 rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-purple-500"
              initial={{ width: "0%" }}
              animate={{ width: "22%" }}
              transition={{ duration: 1, delay: 0.7 }}
            />
          </div>
        </div>
      </div>

      {/* Cognitive Feed */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden flex flex-col">
        <div className="px-5 py-3 bg-muted/30 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-2">
                <Layers className="h-3.5 w-3.5 text-muted-foreground/60" />
                <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Episodic → LongTerm Migration</span>
            </div>
            <span className="text-[9px] font-bold text-emerald-500 uppercase tracking-widest">Active Consolidator</span>
        </div>
        
        <div className="divide-y divide-border/50 max-h-[280px] overflow-y-auto">
          {[
            { tier: "LongTerm", fact: "HCP Preferred engagement remains 8:00 AM EST", confidence: 0.98, time: "2h ago" },
            { tier: "Episodic", fact: "User jchen attempted multi-PII bypass on trial log 12", confidence: 0.85, time: "42m ago" },
            { tier: "LongTerm", fact: "Clinical trial 'Acme-G3' reached N=150 threshold", confidence: 1.0, time: "1d ago" },
            { tier: "Episodic", fact: "Latency spike detected in Semantic Vector search", confidence: 0.72, time: "Just now" },
            { tier: "Consolidating", fact: "Synthesizing cross-domain quality anomalies...", confidence: 0.0, time: "Working" },
          ].map((item, i) => (
            <div key={i} className="px-5 py-4 flex flex-col gap-2 hover:bg-muted/5 transition-colors group">
              <div className="flex items-center justify-between">
                <span className={cn(
                  "px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest",
                  item.tier === 'LongTerm' ? "bg-purple-500/10 text-purple-600" :
                  item.tier === 'Episodic' ? "bg-cyan-500/10 text-cyan-600" :
                  "bg-amber-500/10 text-amber-600 animate-pulse"
                )}>
                  {item.tier}
                </span>
                <span className="text-[9px] font-mono text-muted-foreground/40">{item.time}</span>
              </div>
              <p className="text-xs font-medium text-foreground leading-relaxed">{item.fact}</p>
              {item.tier !== 'Consolidating' && (
                <div className="flex items-center gap-2 mt-1">
                    <div className="h-0.5 w-12 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-muted-foreground/30" style={{ width: `${item.confidence * 100}%` }} />
                    </div>
                    <span className="text-[8px] font-bold text-muted-foreground/40 uppercase">Confidence: {Math.round(item.confidence * 100)}%</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button className="flex items-center justify-center gap-2 py-3 rounded-xl bg-card border border-border text-[10px] font-black uppercase tracking-widest hover:bg-muted transition-all">
          <History className="h-3.5 w-3.5" />
          Full Index
        </button>
        <button className="flex items-center justify-center gap-2 py-3 rounded-xl bg-cyan-600 text-white text-[10px] font-black uppercase tracking-widest shadow-lg shadow-cyan-600/20 hover:shadow-cyan-600/40 transition-all">
          <Save className="h-3.5 w-3.5" />
          Sync Core
        </button>
      </div>
    </div>
  )
}
