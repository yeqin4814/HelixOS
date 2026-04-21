"use client"

import React, { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  FileText, 
  Sparkles, 
  ChevronRight, 
  X, 
  Download, 
  Share2, 
  CheckCircle2, 
  Clock,
  ShieldCheck,
  Bot,
  Loader2
} from "lucide-react"
import { Button } from "@/components/atomic/button"
import { Badge } from "@/components/atomic/badge"
import { Progress } from "@/components/atomic/progress"
import { cn } from "@/lib/utils"
import { useProgram } from "@/context/program-context"

interface NDAAutomatorProps {
  isOpen: boolean
  onClose: () => void
  moduleTitle: string
}

export function NDAAutomator({ isOpen, onClose, moduleTitle }: NDAAutomatorProps) {
  const { activeProgram } = useProgram()
  const [step, setStep] = useState<"initializing" | "generating" | "reviewing">("initializing")
  const [logs, setLogs] = useState<string[]>([])
  const [content, setContent] = useState<string>("")

  const steps = [
    "Harvesting evidence from Evidence Center...",
    "Analyzing Protocol PICO definitions...",
    "Cross-referencing ICH E3 guidelines...",
    "Synthesizing Module 2.5 Clinical Overview...",
    "Validating claims against safety profile..."
  ]

  useEffect(() => {
    if (isOpen && step === "initializing") {
      let currentIdx = 0
      const interval = setInterval(() => {
        if (currentIdx < steps.length) {
          setLogs(prev => [...prev, steps[currentIdx]])
          currentIdx++
        } else {
          clearInterval(interval)
          setStep("generating")
          setTimeout(() => {
            setStep("reviewing")
            generateContent()
          }, 2000)
        }
      }, 800)
      return () => clearInterval(interval)
    }
  }, [isOpen])

  const generateContent = () => {
    const programName = activeProgram?.name || "Global"
    const candidate = activeProgram?.candidateName || "Candidate-X"
    
    setContent(`
# Module 2.5: Clinical Overview
## 1. Product Context: ${candidate}

The clinical development program for **${candidate}** was designed to address critical unmet needs in the target therapeutic area. This overview summarizes the clinical data that supports the safety and efficacy of the product.

### 2. Efficacy Rationale
Based on the **Mission ${programName}** protocol, the primary endpoint was met with a high degree of statistical significance. The PICO-aligned evidence highlights a redundant benefit across geriatric cohorts.

### 3. Safety Profile
The cumulative safety score of **${activeProgram?.safetyScore || 88}/100** indicates a robust tolerability profile. Incidence of Treatment-Emergent Adverse Events (TEAEs) was lower than historical benchmarks for ${candidate}.

### 4. Risk-Benefit Assessment
The benefit-risk ratio is determined to be highly favorable, supported by the **Helix Evidence Node** real-world data integration.
    `.trim())
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/80 backdrop-blur-md"
      />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="relative w-full max-w-4xl bg-zinc-950 border border-zinc-800 rounded-[40px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="p-8 border-b border-zinc-900 flex items-center justify-between bg-zinc-900/10">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-purple-500/10 text-purple-500">
                <Bot className="w-6 h-6 animate-pulse" />
            </div>
            <div>
                <h3 className="text-xl font-bold text-white tracking-tighter uppercase italic">{moduleTitle} <span className="text-purple-500">Automator</span></h3>
                <div className="flex items-center gap-2 text-[10px] text-zinc-500 font-mono uppercase tracking-widest mt-1">
                    <div className={cn("w-1.5 h-1.5 rounded-full", step === "reviewing" ? "bg-emerald-500" : "bg-purple-500 animate-pulse")} />
                    {step === "reviewing" ? "READY FOR ADJUDICATION" : "AGENT SYNTHESIS IN PROGRESS"}
                </div>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full hover:bg-zinc-900">
            <X className="w-5 h-5 text-zinc-500" />
          </Button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden flex">
          {/* Progress / Logs Sidebar */}
          <div className="w-80 border-r border-zinc-900 bg-black/40 p-8 space-y-8 flex flex-col">
            <div className="space-y-4">
                <div className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Agent Reasoning Log</div>
                <div className="space-y-3">
                    {logs.map((log, i) => (
                        <motion.div 
                            key={i}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex items-start gap-3 text-[11px] text-zinc-400 font-medium italic"
                        >
                            <div className="mt-1 w-1 h-1 rounded-full bg-emerald-500 flex-shrink-0" />
                            {log}
                        </motion.div>
                    ))}
                    {step !== "reviewing" && (
                        <div className="flex items-center gap-3 text-[11px] text-purple-500 italic animate-pulse">
                            <Loader2 className="w-3 h-3 animate-spin" />
                            Next cycle starting...
                        </div>
                    )}
                </div>
            </div>

            <div className="mt-auto space-y-4 pt-8 border-t border-zinc-900">
                <div className="p-4 rounded-2xl bg-zinc-900/50 border border-zinc-800 space-y-3">
                    <div className="flex items-center justify-between text-[10px] uppercase font-bold tracking-tighter text-zinc-500">
                        <span>Confidence</span>
                        <span className="text-success">98.2%</span>
                    </div>
                    <Progress value={98.2} className="h-1 bg-black" indicatorClassName="bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                </div>
            </div>
          </div>

          {/* Main Document Workspace */}
          <div className="flex-1 overflow-y-auto p-12 bg-zinc-950/50">
            {step === "reviewing" ? (
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="prose prose-invert max-w-none"
                >
                    <div className="bg-white/5 p-8 rounded-3xl border border-white/10 font-serif leading-relaxed text-zinc-300">
                        <pre className="whitespace-pre-wrap font-serif text-[15px]">
                            {content}
                        </pre>
                    </div>
                </motion.div>
            ) : (
                <div className="flex flex-col items-center justify-center h-full text-center space-y-6">
                    <div className="relative w-24 h-24">
                        <div className="absolute inset-0 bg-purple-500/10 blur-3xl rounded-full" />
                        <div className="absolute inset-0 border-2 border-dashed border-purple-500/50 rounded-full animate-spin [animation-duration:10s]" />
                        <div className="absolute inset-4 border-2 border-purple-500/20 rounded-full animate-pulse" />
                        <div className="absolute inset-0 flex items-center justify-center">
                            <Sparkles className="w-10 h-10 text-purple-500" />
                        </div>
                    </div>
                    <div className="space-y-1">
                        <h4 className="text-xl font-bold italic uppercase tracking-tighter text-white">Synthesizing Dossier</h4>
                        <p className="text-sm text-zinc-500 italic lowercase">Consulting Evidence Node artifacts...</p>
                    </div>
                </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-8 border-t border-zinc-900 flex items-center justify-between bg-zinc-900/10">
          <div className="flex gap-3">
             <Button variant="outline" className="border-zinc-800 bg-zinc-900/50 text-zinc-400 text-xs gap-2 rounded-2xl h-11 px-6">
                <Share2 className="w-4 h-4" />
                Invite Collaborator
             </Button>
             <Button variant="outline" className="border-zinc-800 bg-zinc-900/50 text-zinc-400 text-xs gap-2 rounded-2xl h-11 px-6">
                <Download className="w-4 h-4" />
                Export eCTD
             </Button>
          </div>
          <div className="flex gap-4">
             <Button variant="ghost" className="text-zinc-500 text-xs font-bold uppercase tracking-widest hover:text-white h-11 px-8 rounded-2xl">
                Refine by Agent
             </Button>
             <Button 
                disabled={step !== "reviewing"}
                className={cn(
                    "bg-purple-600 hover:bg-purple-500 text-white font-black text-xs uppercase tracking-[0.2em] h-11 px-10 rounded-2xl shadow-xl shadow-purple-900/20 transition-all active:scale-95",
                    step !== "reviewing" && "opacity-50 grayscale"
                )}
             >
                <ShieldCheck className="w-4 h-4 mr-2" />
                ACCEPT & SIGN
             </Button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
