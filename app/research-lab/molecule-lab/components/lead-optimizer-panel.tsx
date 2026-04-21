"use client"

import React from "react"
import { Sparkles } from "lucide-react"
import { Card } from "@/components/atomic/card"
import { Button } from "@/components/atomic/button"
import { Progress } from "@/components/atomic/progress"
import { cn } from "@/lib/utils"

interface LeadOptimizerPanelProps {
  isGenerating: boolean
  generationProgress: number
  mutations: any[]
  onRunSweep: () => void
  onApplyMutation: (mutation: any) => void
  onClearMutations: () => void
}

export function LeadOptimizerPanel({
  isGenerating,
  generationProgress,
  mutations,
  onRunSweep,
  onApplyMutation,
  onClearMutations
}: LeadOptimizerPanelProps) {
  return (
    <Card className="bg-gradient-to-br from-blue-950/20 to-black border-zinc-800 p-8 flex flex-col items-start gap-6 text-left relative overflow-hidden group">
      <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
        <Sparkles className="w-6 h-6 text-blue-400" />
      </div>
      <div className="space-y-2 relative z-10">
        <h4 className="text-sm font-black uppercase tracking-tighter italic text-blue-400">Agentic Lead Optimizer</h4>
        <p className="text-xs text-zinc-500 leading-relaxed italic">AI-agent can propose chemical variants with optimized LogP and Binding Affinity.</p>
      </div>
      
      {isGenerating ? (
        <div className="w-full space-y-4 pt-2">
          <div className="flex justify-between text-[10px] font-mono text-blue-500 uppercase animate-pulse">
            <span>Synthesizing SAR...</span>
            <span>{generationProgress}%</span>
          </div>
          <Progress value={generationProgress} className="h-0.5 bg-blue-950" indicatorClassName="bg-blue-500" />
        </div>
      ) : mutations.length > 0 ? (
        <div className="w-full space-y-3">
          <div className="text-[9px] font-black text-zinc-600 uppercase tracking-widest mb-1">Proposed Variants</div>
          {mutations.map((m, i) => (
            <div 
              key={i} 
              onClick={() => onApplyMutation(m)}
              className="p-4 rounded-xl bg-black/40 border border-blue-900/20 hover:border-blue-500/50 cursor-pointer transition-all hover:-translate-y-1 shadow-lg"
            >
              <div className="flex justify-between items-center mb-1">
                <span className="text-[11px] font-bold text-white uppercase italic tracking-tighter">{m.name}</span>
                <span className={cn(
                  "text-[9px] font-mono font-black",
                  m.impact > 0 ? "text-success" : "text-destructive"
                )}>{m.impact > 0 ? "+" : ""}{m.impact} kcal</span>
              </div>
              <div className="text-[9px] text-zinc-700 font-mono truncate">{m.smiles}</div>
            </div>
          ))}
          <Button 
            variant="ghost" 
            onClick={onClearMutations}
            className="w-full text-[9px] h-8 text-zinc-700 hover:text-zinc-400 uppercase tracking-widest font-black"
          >
            Clear Mutations
          </Button>
        </div>
      ) : (
        <Button 
          onClick={onRunSweep}
          className="w-full bg-blue-600/10 border border-blue-500/50 text-blue-400 hover:bg-blue-600/20 font-black text-[10px] uppercase tracking-[0.2em] h-12 rounded-xl"
        >
          Run Generative Sweep
        </Button>
      )}
      <Sparkles className="absolute -bottom-10 -right-10 w-32 h-32 text-blue-500/5 group-hover:scale-125 transition-transform duration-1000" />
    </Card>
  )
}
