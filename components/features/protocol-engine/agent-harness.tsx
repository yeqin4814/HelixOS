"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Sparkles, X, Check, ArrowRight, MessageSquare, AlertCircle, Shield, Terminal, Loader2, Lock, Unlock } from "lucide-react"
import { useProtocolStore } from "@/lib/stores/protocol-store"
import { NexusProvider } from "@/lib/agent/nexus-provider"
import { Button } from "@/components/atomic/button"
import { Card, CardContent } from "@/components/atomic/card"
import { Badge } from "@/components/atomic/badge"
import { ScrollArea } from "@/components/atomic/scroll-area"
import { cn } from "@/lib/utils"

export interface AgentSuggestion {
  id: string
  type: 'improvement' | 'warning' | 'question'
  field: 'population' | 'intervention' | 'comparison' | 'outcome' | 'general'
  originalText?: string
  suggestedText?: string
  reasoning: string
}

interface AgentHarnessProps {
  suggestions: AgentSuggestion[]
  onAccept: (suggestion: AgentSuggestion) => void
  onReject: (suggestion: AgentSuggestion) => void
  onClose: () => void
}

export default function AgentHarness({ suggestions = [], onAccept, onReject, onClose }: AgentHarnessProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [view, setView] = useState<'insights' | 'nexus-log'>('insights')
  
  const activeProtocol = useProtocolStore(state => state.activeProtocol)
  const nexusStatus = activeProtocol?.nexusStatus || 'idle'
  const auditLogs = activeProtocol?.auditLogs || []
  
  const currentSuggestion = suggestions[currentIndex]

  return (
    <div className="flex flex-col h-full bg-[#0D0E15] border-l border-white/5 shadow-2xl relative z-20 overflow-hidden">
      {/* Header */}
      <div className="p-5 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20 shadow-premium">
            <Sparkles className="h-4 w-4 text-primary" />
          </div>
          <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">Agentic Insight Node</h2>
        </div>
        <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl hover:bg-white/5 text-muted-foreground" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* View Switcher */}
      <div className="flex border-b border-white/5 bg-white/[0.01] p-1.5">
        <button 
          onClick={() => setView('insights')}
          className={cn(
            "flex-1 py-2.5 text-[10px] font-black uppercase tracking-[0.2em] rounded-xl transition-all",
            view === 'insights' ? "bg-primary text-white shadow-premium" : "text-muted-foreground hover:text-white"
          )}
        >
          Strategic Insights
        </button>
        <button 
          onClick={() => setView('nexus-log')}
          className={cn(
            "flex-1 py-2.5 text-[10px] font-black uppercase tracking-[0.2em] rounded-xl transition-all flex items-center justify-center gap-2",
            view === 'nexus-log' ? "bg-white/[0.05] text-success shadow-inner" : "text-muted-foreground hover:text-white"
          )}
        >
          <Shield className="h-3 w-3" />
          Protocol Methods
        </button>
      </div>

      {/* Content */}
      <ScrollArea className="flex-1">
        <div className="p-8">
          <AnimatePresence mode="wait">
            {view === 'insights' ? (
              <div className="space-y-8">
                {nexusStatus === 'provisioning' ? (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center justify-center py-20 text-center gap-8"
                  >
                    <div className="relative">
                      <div className="h-24 w-24 rounded-full border-4 border-primary/10 animate-pulse" />
                      <Loader2 className="h-10 w-10 text-primary animate-spin absolute inset-0 m-auto" />
                      <div className="absolute inset-0 rounded-full border-2 border-primary/20 border-t-transparent animate-[spin_3s_linear_infinite]" />
                    </div>
                    <div className="space-y-3">
                       <h3 className="text-sm font-black text-white uppercase tracking-widest">Provisioning Secure Nexus Node</h3>
                       <p className="text-[10px] text-muted-foreground/60 uppercase tracking-widest leading-relaxed max-w-[240px]">Isolating agentic logic at institutional bridge 100.102.193.58 via Landlock/seccomp...</p>
                    </div>
                  </motion.div>
                ) : suggestions.length > 0 ? (
                  <motion.div
                    key={currentSuggestion?.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-8"
                  >
                    {/* Status Header */}
                    <div className="flex items-center justify-between text-[10px] font-black text-muted-foreground/40 uppercase tracking-[0.2em]">
                      <span>Proposal {currentIndex + 1} of {suggestions.length}</span>
                      <Badge variant="outline" className={cn(
                        "px-3 py-1 rounded-lg border-2 font-black tracking-widest",
                        currentSuggestion?.type === 'improvement' ? "border-success/20 text-success bg-success/5 text-[9px]" :
                        currentSuggestion?.type === 'warning' ? "border-warning/20 text-warning bg-warning/5 text-[9px]" : "border-primary/20 text-primary bg-primary/5 text-[9px]"
                      )}>
                        {currentSuggestion?.type}
                      </Badge>
                    </div>

                    {/* Insight Card */}
                    <div className="space-y-6">
                      <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/5 relative overflow-hidden group/card shadow-lg">
                        <div className="absolute top-0 left-0 w-1 h-full bg-primary/30 group-hover/card:bg-primary transition-colors" />
                        <div className="flex gap-4">
                          <MessageSquare className="h-5 w-5 text-primary shrink-0 mt-1" />
                          <p className="text-base font-medium text-slate-200 leading-relaxed tracking-tight">
                            {currentSuggestion?.reasoning}
                          </p>
                        </div>
                      </div>

                      {currentSuggestion?.suggestedText && (
                        <div className="space-y-3">
                          <div className="text-[10px] font-black text-muted-foreground/40 uppercase tracking-[0.2em] pl-1">Suggested Transformation</div>
                          <div className="rounded-2xl bg-success/5 border border-success/10 p-6 text-sm font-black text-white leading-relaxed uppercase tracking-tight shadow-inner">
                            {currentSuggestion?.suggestedText}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col gap-3 pt-4">
                      <Button 
                        className="w-full bg-primary hover:bg-primary/90 text-white rounded-2xl h-14 shadow-premium shadow-primary/20 font-black uppercase tracking-[0.2em] text-[11px] gap-3"
                        onClick={() => {
                            onAccept(currentSuggestion)
                            if (currentIndex < suggestions.length - 1) setCurrentIndex(v => v + 1)
                        }}
                      >
                        <Check className="h-5 w-5" />
                        Commit Refinement
                      </Button>
                      <Button 
                        variant="outline" 
                        className="w-full rounded-2xl h-14 font-black uppercase tracking-[0.2em] text-[11px] gap-3 border-white/10 text-muted-foreground hover:bg-white/5"
                        onClick={() => {
                            onReject(currentSuggestion)
                            if (currentIndex < suggestions.length - 1) setCurrentIndex(v => v + 1)
                        }}
                      >
                        <X className="h-5 w-5" />
                        Dismiss Insight
                      </Button>
                    </div>
                  </motion.div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-20 text-center gap-6">
                    <div className="h-20 w-20 rounded-3xl bg-white/[0.03] border border-white/5 flex items-center justify-center shadow-inner">
                      <Check className="h-10 w-10 text-muted-foreground/20" />
                    </div>
                    <p className="text-[10px] font-black text-muted-foreground/40 uppercase tracking-[0.2em] leading-relaxed max-w-[200px]">
                      No active suggestions.<br/>Consensus Reached.
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-6 font-mono text-[11px]"
              >
                <div className="flex items-center justify-between border-b pb-4 mb-6 border-white/5 font-sans">
                  <div className="flex items-center gap-3 text-muted-foreground/60 uppercase tracking-[0.2em] font-black text-[9px]">
                    <Shield className="h-4 w-4 text-success" />
                    OpenShell Audit Ledger
                  </div>
                  <div className="text-[9px] font-black text-muted-foreground/20 tracking-widest">ID: {activeProtocol?.nexusSandboxId || 'GENESIS'}</div>
                </div>

                <div className="space-y-3">
                  {auditLogs.length > 0 ? auditLogs.map((log, i) => (
                    <div key={i} className={cn(
                      "p-4 rounded-xl border flex flex-col gap-2 transition-all hover:translate-x-1 duration-300 shadow-md",
                      log.type === 'allow' ? "bg-success/5 border-success/10 text-success" :
                      log.type === 'deny' ? "bg-rose-500/5 border-rose-500/10 text-rose-500" :
                      log.type === 'error' ? "bg-warning/5 border-warning/10 text-warning" :
                      "bg-white/[0.03] border-white/5 text-muted-foreground/60"
                    )}>
                      <div className="flex items-center justify-between font-black uppercase tracking-[0.2em] text-[9px]">
                        <div className="flex items-center gap-1.5">
                          {log.type === 'allow' && <Unlock className="h-3 w-3 shadow-glow-emerald" />}
                          {log.type === 'deny' && <Lock className="h-3 w-3" />}
                          {log.type}
                        </div>
                        <span className="opacity-40">{new Date(log.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', second:'2-digit'})}</span>
                      </div>
                      <div className="leading-relaxed font-medium font-sans text-xs tracking-tight normal-case text-slate-200">{log.message}</div>
                    </div>
                  )) : (
                    <div className="py-24 text-center text-muted-foreground/20 space-y-4">
                      <Terminal className="h-12 w-12 mx-auto opacity-20" />
                      <p className="text-[10px] font-black uppercase tracking-[0.3em]">No Audit Persistence</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </ScrollArea>

      {/* Navigation Footer */}
      {suggestions.length > 1 && (
         <div className="p-6 border-t border-white/5 flex items-center justify-between bg-white/[0.01]">
            <Button 
                variant="ghost" 
                size="sm" 
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex(v => v - 1)}
                 className="text-[10px] font-black uppercase tracking-[0.2rem] h-10 hover:bg-white/5 px-6 rounded-xl"
            >
                Previous
            </Button>
            <Button 
                variant="ghost" 
                size="sm" 
                disabled={currentIndex === suggestions.length - 1}
                onClick={() => setCurrentIndex(v => v + 1)}
                className="text-[10px] font-black uppercase tracking-[0.2rem] h-10 hover:bg-white/5 px-6 rounded-xl"
            >
                Next
            </Button>
         </div>
      )}
    </div>
  )
}
