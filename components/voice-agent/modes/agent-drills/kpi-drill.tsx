"use client"

import { motion } from "framer-motion"
import { BarChart3, TrendingUp, TrendingDown, Clock, Zap } from "lucide-react"

export function KPIDrill({ data }: { data?: any }) {
  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 rounded-2xl bg-card border border-border flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50">Processing Velocity</span>
            <div className="h-2 w-2 rounded-full bg-teal-500 animate-pulse" />
          </div>
          <div className="flex items-end gap-2">
            <span className="text-3xl font-black text-foreground">1.4s</span>
            <span className="text-[10px] font-bold text-emerald-500 mb-1 flex items-center">
              <TrendingUp className="h-3 w-3 mr-0.5" />
              12% faster
            </span>
          </div>
          <div className="w-full bg-muted/30 h-1.5 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: "85%" }}
              className="h-full bg-teal-500 rounded-full"
            />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-card border border-border flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50">Batch Success Rate</span>
            <div className="h-2 w-2 rounded-full bg-emerald-500" />
          </div>
          <div className="flex items-end gap-2">
            <span className="text-3xl font-black text-foreground">99.98%</span>
            <span className="text-[10px] font-bold text-emerald-500 mb-1 flex items-center">
              Target: 99.9%
            </span>
          </div>
          <div className="w-full bg-muted/30 h-1.5 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: "99.98%" }}
              className="h-full bg-emerald-500 rounded-full"
            />
          </div>
        </div>
      </div>

      <div className="bg-teal-500/5 border border-teal-500/10 rounded-2xl p-5 flex items-center gap-4">
        <div className="h-12 w-12 rounded-xl bg-teal-500 flex items-center justify-center shrink-0 shadow-lg shadow-teal-500/20">
          <Zap className="h-6 w-6 text-white" />
        </div>
        <div className="flex-1">
          <h4 className="text-sm font-black text-foreground mb-1">Optimized Execution Path Found</h4>
          <p className="text-xs text-muted-foreground leading-relaxed">
            The KPI agent has identified a 22ms latency reduction by re-routing the Heartbeat Aggregator through the local spillway.
          </p>
        </div>
        <button className="px-4 py-2 rounded-xl bg-teal-500/10 border border-teal-500/20 text-[10px] font-black uppercase tracking-widest text-teal-600 hover:bg-teal-500 hover:text-white transition-all">
          Apply
        </button>
      </div>
    </div>
  )
}
