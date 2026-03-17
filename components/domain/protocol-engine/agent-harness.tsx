"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Sparkles, X, Check, ArrowRight, MessageSquare, AlertCircle, Shield, Terminal, Loader2, Lock, Unlock } from "lucide-react"
import { useProtocolStore } from "@/lib/stores/protocol-store"
import { NexusProvider } from "@/lib/agent/nexus-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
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
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 border-l border-border shadow-2xl relative z-20 overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-border flex items-center justify-between bg-indigo-600 text-white">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 fill-white" />
          <h2 className="text-sm font-bold uppercase tracking-widest">Agentic Insight</h2>
        </div>
        <Button variant="ghost" size="icon" className="text-white hover:bg-white/10" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* View Switcher */}
      <div className="flex border-b border-border bg-slate-50 dark:bg-slate-900/50 p-1">
        <button 
          onClick={() => setView('insights')}
          className={cn(
            "flex-1 py-2 text-[10px] font-bold uppercase tracking-widest rounded-md transition-all",
            view === 'insights' ? "bg-white dark:bg-slate-800 shadow-sm text-indigo-600" : "text-slate-500 hover:text-slate-700"
          )}
        >
          Insights
        </button>
        <button 
          onClick={() => setView('nexus-log')}
          className={cn(
            "flex-1 py-2 text-[10px] font-bold uppercase tracking-widest rounded-md transition-all flex items-center justify-center gap-2",
            view === 'nexus-log' ? "bg-white dark:bg-slate-800 shadow-sm text-emerald-600" : "text-slate-500 hover:text-slate-700"
          )}
        >
          <Shield className="h-3 w-3" />
          Methods Log
        </button>
      </div>

      {/* Suggestions List/Carousel */}
      <ScrollArea className="flex-1">
        <div className="p-6">
          <AnimatePresence mode="wait">
            {view === 'insights' ? (
              <div className="space-y-6">
                {nexusStatus === 'provisioning' ? (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center justify-center py-20 text-center gap-6"
                  >
                    <div className="relative">
                      <div className="h-20 w-20 rounded-full border-4 border-indigo-100 dark:border-indigo-900 animate-pulse" />
                      <Loader2 className="h-8 w-8 text-indigo-600 animate-spin absolute inset-0 m-auto" />
                    </div>
                    <div className="space-y-2">
                       <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-tight">Provisioning Nexus Sandbox</h3>
                       <p className="text-[11px] text-slate-500 max-w-[200px]">Securely isolating agent at 100.102.193.58 via Landlock/seccomp...</p>
                    </div>
                  </motion.div>
                ) : suggestions.length > 0 ? (
                  <motion.div
                    key={currentSuggestion?.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    {/* Status Indicator */}
                    <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                      <span>Suggestion {currentIndex + 1} of {suggestions.length}</span>
                      <span className={cn(
                        "px-2 py-0.5 rounded-full",
                        currentSuggestion?.type === 'improvement' ? "bg-emerald-100 text-emerald-700" :
                        currentSuggestion?.type === 'warning' ? "bg-amber-100 text-amber-700" : "bg-blue-100 text-blue-700"
                      )}>
                        {currentSuggestion?.type}
                      </span>
                    </div>

                    {/* Insight Content */}
                    <div className="space-y-4">
                      <div className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/50">
                        <p className="text-sm text-slate-700 dark:text-slate-300 italic flex gap-2">
                          <MessageSquare className="h-4 w-4 text-indigo-500 shrink-0 mt-0.5" />
                          "{currentSuggestion?.reasoning}"
                        </p>
                      </div>

                      {currentSuggestion?.suggestedText && (
                        <div className="space-y-3">
                          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Suggested Change</div>
                          <Card className="border-emerald-500/20 bg-emerald-500/5 shadow-none overflow-hidden">
                            <CardContent className="p-4 text-sm text-slate-800 dark:text-slate-200">
                              {currentSuggestion?.suggestedText}
                            </CardContent>
                          </Card>
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col gap-2 pt-4">
                      <Button 
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl h-12 shadow-lg shadow-indigo-600/20 font-bold gap-2"
                        onClick={() => {
                            onAccept(currentSuggestion)
                            if (currentIndex < suggestions.length - 1) setCurrentIndex(v => v + 1)
                        }}
                      >
                        <Check className="h-4 w-4" />
                        Accept Suggestion
                      </Button>
                      <Button 
                        variant="outline" 
                        className="w-full rounded-xl h-12 font-bold gap-2"
                        onClick={() => {
                            onReject(currentSuggestion)
                            if (currentIndex < suggestions.length - 1) setCurrentIndex(v => v + 1)
                        }}
                      >
                        <X className="h-4 w-4" />
                        Dismiss
                      </Button>
                    </div>
                  </motion.div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-20 text-center gap-4">
                    <div className="h-16 w-16 rounded-full bg-slate-100 flex items-center justify-center">
                      <Check className="h-8 w-8 text-slate-300" />
                    </div>
                    <p className="text-sm text-slate-500">No active suggestions. Your protocol is aligned with identified clinical patterns.</p>
                  </div>
                )}
              </div>
            ) : (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-4 font-mono text-[11px]"
              >
                <div className="flex items-center justify-between border-b pb-2 mb-4 border-border">
                  <div className="flex items-center gap-2 text-slate-500 uppercase tracking-widest font-sans font-bold">
                    <Shield className="h-3 w-3" />
                    OpenShell Audit Ledger
                  </div>
                  <div className="text-[9px] text-slate-400">ID: {activeProtocol?.nexusSandboxId || 'N/A'}</div>
                </div>

                <div className="space-y-2">
                  {auditLogs.length > 0 ? auditLogs.map((log, i) => (
                    <div key={i} className={cn(
                      "p-2 rounded border flex flex-col gap-1",
                      log.type === 'allow' ? "bg-emerald-500/5 border-emerald-500/10 text-emerald-700" :
                      log.type === 'deny' ? "bg-rose-500/5 border-rose-500/10 text-rose-700" :
                      log.type === 'error' ? "bg-amber-500/5 border-amber-500/10 text-amber-700" :
                      "bg-slate-500/5 border-slate-500/10 text-slate-500"
                    )}>
                      <div className="flex items-center justify-between font-bold">
                        <div className="flex items-center gap-1">
                          {log.type === 'allow' && <Unlock className="h-3 w-3" />}
                          {log.type === 'deny' && <Lock className="h-3 w-3" />}
                          {log.type.toUpperCase()}
                        </div>
                        <span className="text-[9px] opacity-50">{new Date(log.timestamp).toLocaleTimeString()}</span>
                      </div>
                      <div className="leading-tight opacity-90">{log.message}</div>
                    </div>
                  )) : (
                    <div className="py-20 text-center text-slate-400">
                      <Terminal className="h-8 w-8 mx-auto mb-2 opacity-20" />
                      No audit events recorded for this session.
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
         <div className="p-4 border-t border-border flex items-center justify-between bg-slate-50 dark:bg-slate-900/50">
            <Button 
                variant="ghost" 
                size="sm" 
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex(v => v - 1)}
                 className="text-[10px] font-bold uppercase tracking-widest h-8"
            >
                Previous
            </Button>
            <Button 
                variant="ghost" 
                size="sm" 
                disabled={currentIndex === suggestions.length - 1}
                onClick={() => setCurrentIndex(v => v + 1)}
                className="text-[10px] font-bold uppercase tracking-widest h-8"
            >
                Next
            </Button>
         </div>
      )}
    </div>
  )
}
