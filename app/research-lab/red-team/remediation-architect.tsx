"use client"

import { useState } from "react"
import { 
  ShieldCheck, 
  Zap, 
  ArrowRight, 
  Scale, 
  FileText, 
  CheckCircle2, 
  Activity, 
  Loader2,
  ChevronRight,
  Target,
  FlaskConical,
  BookOpen
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogDescription,
  DialogFooter
} from "@/components/atomic/dialog"
import { Button } from "@/components/atomic/button"
import { Badge } from "@/components/atomic/badge"
import { Progress } from "@/components/atomic/progress"
import { useFeedback } from "@/lib/hooks/use-feedback"
import { InlineStatus } from "@/components/atomic/inline-status"
import { cn } from "@/lib/utils"
import Link from "next/link"

interface RemediationArchitectProps {
  gap: string
}

export function RemediationArchitect({ gap }: RemediationArchitectProps) {
  const feedback = useFeedback()
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [remediationPlan, setRemediationPlan] = useState<any | null>(null)
  const [step, setStep] = useState(0)

  const handleLaunchAgent = () => {
    setIsAnalyzing(true)
    setRemediationPlan(null)
    setStep(0)

    const steps = [
      "Decomposing Gap architecture...",
      "Searching G-Data Commons for population density...",
      "Generating Target Trial Emulation (TTE) blueprint...",
      "Optimizing estimand for regulatory alignment...",
      "Finalizing Remediation Strategy..."
    ]

    let currentStep = 0
    const interval = setInterval(() => {
      if (currentStep < steps.length - 1) {
        currentStep++
        setStep(currentStep)
      } else {
        clearInterval(interval)
      }
    }, 1200)

    setTimeout(() => {
      setIsAnalyzing(false)
      setRemediationPlan({
        title: "Synthetic Digital Twin Supplement",
        type: "TTE Study",
        estimatedN: 420,
        confidence: 0.92,
        duration: "14 Days (Simulated)",
        summary: "Leverage Helix Digital Twins to emulate a strict adherence cohort, adjusting for crossover confounders identified by the Red Team.",
        targetEndpoint: "Progression Free Survival (PFS)",
        tools: ["Simulator", "Causal Engine", "SAP Agent"]
      })
      feedback.setSuccess("Remediation Strategy Generated: The Architect has designed a study blueprint to bridge the identified gap.")
    }, 6500)
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className="w-full bg-cyan-600/20 border border-cyan-500/50 text-cyan-400 hover:bg-cyan-600/30 gap-2 font-bold text-xs uppercase tracking-tighter">
          <Scale className="w-3 h-3" />
          Bridge with Remediation Architect
          <ChevronRight className="w-3 h-3" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl bg-zinc-950 border-zinc-800 text-zinc-100 p-0 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 via-transparent to-purple-500/5 pointer-events-none" />
        
        <DialogHeader className="p-8 pb-0">
          <div className="flex items-center gap-3 text-cyan-500 font-mono text-[10px] uppercase tracking-widest mb-2">
            <Zap className="w-4 h-4 fill-current" />
            <span>Agentic Remediation Workflow</span>
          </div>
          <DialogTitle className="text-2xl font-bold tracking-tight uppercase tracking-tighter italic">
            Remediation <span className="text-zinc-500">Architect</span>
          </DialogTitle>
          <DialogDescription className="text-zinc-500 italic">
            Transforming regulatory landmines into evidence-based study protocols.
          </DialogDescription>
        </DialogHeader>

        <div className="p-8 space-y-8">
          {/* Context Card */}
          <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800 space-y-2">
            <div className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest">Identified Gap</div>
            <div className="flex items-center gap-3 text-sm text-destructive font-serif italic">
               <Target className="w-4 h-4 shrink-0" />
               {gap}
            </div>
          </div>

          {!isAnalyzing && !remediationPlan && (
            <div className="flex flex-col items-center justify-center py-10 space-y-6">
               <div className="w-20 h-20 rounded-full bg-cyan-950/20 border border-cyan-500/30 flex items-center justify-center relative overflow-hidden group">
                  <div className="absolute inset-0 bg-cyan-500/10 animate-pulse" />
                  <Activity className="w-10 h-10 text-cyan-500 relative z-10" />
               </div>
               <div className="text-center space-y-1">
                  <p className="text-sm font-bold text-zinc-300">Launch Remediation Agent</p>
                  <p className="text-xs text-zinc-500 max-w-sm">The Agent will cross-reference your gap with available Digital Twin cohorts to design a bridging study.</p>
               </div>
               <Button 
                onClick={handleLaunchAgent}
                className="bg-cyan-600 hover:bg-cyan-500 text-white font-black px-10 h-12 rounded-2xl shadow-xl shadow-cyan-900/20"
               >
                 START ARCHITECT ANALYSIS
               </Button>
            </div>
          )}

          {isAnalyzing && (
            <div className="flex flex-col items-center justify-center py-10 space-y-8">
               <div className="relative w-24 h-24">
                  <div className="absolute inset-0 rounded-full border-4 border-cyan-900" />
                  <div className="absolute inset-0 rounded-full border-4 border-t-cyan-500 animate-spin" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Loader2 className="w-8 h-8 text-cyan-500 animate-pulse" />
                  </div>
               </div>
               <div className="space-y-4 w-full max-w-sm">
                  <p className="text-center text-sm font-mono text-cyan-400 uppercase tracking-widest animate-pulse">
                    {["Decomposing...", "Searching...", "Generating...", "Optimizing...", "Finalizing..."][step]}
                  </p>
                  <Progress value={(step + 1) * 20} className="h-1 bg-zinc-900" indicatorClassName="bg-cyan-500 transition-all duration-1000" />
               </div>
            </div>
          )}

          {remediationPlan && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="grid grid-cols-2 gap-4">
                 <div className="p-4 rounded-xl bg-black border border-zinc-800 space-y-1">
                    <p className="text-[10px] text-zinc-600 uppercase font-black tracking-widest">Protocol Type</p>
                    <p className="text-sm font-bold text-white uppercase tracking-tighter italic">{remediationPlan.type}</p>
                 </div>
                 <div className="p-4 rounded-xl bg-black border border-zinc-800 space-y-1 text-right">
                    <p className="text-[10px] text-zinc-600 uppercase font-black tracking-widest">Agent Confidence</p>
                    <p className="text-sm font-bold text-success font-mono">{(remediationPlan.confidence * 100).toFixed(0)}%</p>
                 </div>
              </div>

              <div className="space-y-3">
                 <div className="text-[10px] font-black text-cyan-500 uppercase tracking-[0.2em] mb-2 px-1">Study Blueprint Summary</div>
                 <div className="p-6 rounded-2xl bg-zinc-900/40 border border-zinc-800 space-y-4">
                    <h4 className="text-lg font-bold text-white uppercase italic tracking-wider">{remediationPlan.title}</h4>
                    <p className="text-xs text-zinc-400 leading-relaxed font-serif italic">{remediationPlan.summary}</p>
                    <div className="flex gap-2">
                       {remediationPlan.tools.map((t: string) => (
                         <Badge key={t} variant="outline" className="bg-cyan-950/30 border-cyan-800 text-cyan-400 text-[10px] font-black">{t}</Badge>
                       ))}
                    </div>
                 </div>
              </div>

              <div className="grid grid-cols-3 gap-6 pt-4 border-t border-zinc-900">
                 <div className="space-y-1">
                    <p className="text-[9px] text-zinc-600 uppercase font-black">Target N</p>
                    <p className="text-xl font-black text-white italic">{remediationPlan.estimatedN}</p>
                 </div>
                 <div className="space-y-1">
                    <p className="text-[9px] text-zinc-600 uppercase font-black">Duration</p>
                    <p className="text-xl font-black text-white italic">{remediationPlan.duration}</p>
                 </div>
                 <div className="space-y-1 text-right">
                    <p className="text-[9px] text-zinc-600 uppercase font-black">Endpoint</p>
                    <p className="text-xl font-black text-white italic">PFS</p>
                 </div>
              </div>
            </motion.div>
          )}
        </div>

        <DialogFooter className="p-8 bg-zinc-900/20 border-t border-zinc-800 flex items-center justify-between gap-4">
           {!remediationPlan ? (
             <Button variant="ghost" className="text-zinc-500 hover:text-zinc-300">Cancel</Button>
           ) : (
             <>
               <Button variant="outline" className="border-zinc-800 bg-zinc-950 hover:bg-zinc-900 text-zinc-400 gap-2 h-12 flex-1 rounded-xl">
                 <FileText className="w-4 h-4" />
                 Download eCTD Patch
               </Button>
               <Link href="/research-lab/simulator" className="flex-1">
                 <Button className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-black h-12 rounded-xl shadow-lg shadow-cyan-900/20 gap-2">
                   <FlaskConical className="w-4 h-4" />
                   Launch Simulator Bridge
                   <ArrowRight className="w-4 h-4" />
                 </Button>
               </Link>
             </>
           )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
