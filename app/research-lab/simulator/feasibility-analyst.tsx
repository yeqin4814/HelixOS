"use client"

import { useState } from "react"
import { 
  ShieldCheck, 
  Activity, 
  Target, 
  Users, 
  AlertCircle, 
  ChevronRight, 
  Zap, 
  Search,
  CheckCircle2,
  Loader2,
  ArrowRight,
  Sparkles,
  BarChart3,
  Scale
} from "lucide-react"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from "@/components/atomic/dialog"
import { Button } from "@/components/atomic/button"
import { Badge } from "@/components/atomic/badge"
import { Progress } from "@/components/atomic/progress"
import { Card, CardContent } from "@/components/atomic/card"
import { cn } from "@/lib/utils"
import { motion, AnimatePresence } from "framer-motion"

interface FeasibilityAnalystProps {
  simulationName: string
}

export function FeasibilityAnalyst({ simulationName }: FeasibilityAnalystProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [step, setStep] = useState(0)

  const analysisSteps = [
    { label: "Scrubbing Protocol Constraints", icon: Search },
    { label: "Predicting Patient Dropout Rates", icon: Users },
    { label: "Simulating Site Enrollment Velocity", icon: Activity },
    { label: "Calculating Operational Risk", icon: ShieldCheck }
  ]

  const handleStartAnalysis = () => {
    setIsAnalyzing(true)
    setStep(0)
    
    const interval = setInterval(() => {
      setStep(prev => {
        if (prev >= analysisSteps.length - 1) {
          clearInterval(interval)
          return prev
        }
        return prev + 1
      })
    }, 800)

    setTimeout(() => {
      setIsAnalyzing(false)
    }, 4000)
  }

  return (
    <>
      <Button 
        onClick={() => setIsOpen(true)}
        className="group relative px-6 py-3 rounded-2xl bg-slate-900 border border-indigo-500/30 text-indigo-400 font-black text-[10px] uppercase tracking-widest transition-all hover:bg-slate-800 hover:scale-105 active:scale-95 shadow-xl shadow-indigo-500/10 overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/0 via-indigo-500/5 to-indigo-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
        <Zap className="w-3.5 h-3.5 mr-2 animate-pulse" />
        Audit Feasibility
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-2xl bg-slate-950 border-white/5 p-0 overflow-hidden shadow-2xl rounded-[40px]">
          <div className="absolute top-0 right-0 p-8 pointer-events-none opacity-10">
            <Scale className="w-32 h-32 text-indigo-500" />
          </div>

          <DialogHeader className="p-8 pb-4 text-left">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-500">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div className="space-y-0.5">
                <Badge className="bg-indigo-500/10 text-indigo-500 border-none uppercase tracking-widest text-[9px] font-black px-2 py-0.5 mb-1">Agent: Feasibility AI</Badge>
                <DialogTitle className="text-2xl font-black text-white uppercase italic tracking-tighter">Clinical Feasibility Audit</DialogTitle>
              </div>
            </div>
            <DialogDescription className="text-slate-500 font-medium italic">
              Projecting operational outcomes for <span className="text-white font-bold">{simulationName}</span> using multi-agent site-patient matching.
            </DialogDescription>
          </DialogHeader>

          <div className="px-8 py-4 space-y-6">
            {!isAnalyzing && step === 0 ? (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="grid grid-cols-2 gap-4">
                  <StatCard icon={Target} label="Projected Power" value="92%" color="indigo" />
                  <StatCard icon={Users} label="Target Enrollment" value="450" color="purple" />
                </div>
                <div className="p-6 rounded-[32px] bg-white/5 border border-white/10 space-y-4">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                    <Sparkles className="w-3 h-3 text-indigo-400" />
                    Protocol Scan Summary
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed italic">
                    The current protocol design for <span className="text-white font-bold">{simulationName}</span> involves high-frequency biomarker sampling which may impact patient retention.
                  </p>
                </div>
                <Button 
                  onClick={handleStartAnalysis}
                  className="w-full h-14 bg-indigo-500 hover:bg-indigo-400 text-white font-black text-xs uppercase tracking-[0.2em] rounded-3xl shadow-xl shadow-indigo-500/20 group"
                >
                  Initiate Multi-Agent Audit
                  <ChevronRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </div>
            ) : isAnalyzing ? (
              <div className="py-12 flex flex-col items-center justify-center space-y-8 animate-in fade-in duration-500">
                <div className="relative w-24 h-24">
                  <div className="absolute inset-0 border-2 border-indigo-500/10 rounded-full animate-pulse" />
                  <div className="absolute inset-0 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
                  </div>
                </div>
                <div className="text-center space-y-4">
                  <div className="text-xs font-black text-indigo-500 uppercase tracking-[0.3em] animate-pulse">Running Simulation {step + 1}/{analysisSteps.length}</div>
                  <div className="flex items-center gap-3 px-6 py-2 rounded-full bg-indigo-500/5 border border-indigo-500/10">
                    {(() => {
                      const Icon = analysisSteps[step].icon
                      return <Icon className="w-4 h-4 text-indigo-400" />
                    })()}
                    <span className="text-sm font-black text-white italic tracking-tight">{analysisSteps[step].label}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6 animate-in zoom-in-95 duration-500">
                <div className="flex items-center justify-between p-8 rounded-[40px] bg-indigo-500 shadow-2xl shadow-indigo-500/40 text-white relative overflow-hidden">
                   <div className="space-y-1 relative z-10">
                      <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Feasibility Score</span>
                      <div className="text-5xl font-black italic tracking-tighter">78.4<span className="text-2xl opacity-40">%</span></div>
                   </div>
                   <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-md relative z-10 border border-white/30">
                      <BarChart3 className="w-8 h-8" />
                   </div>
                   <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full translate-x-1/2 -translate-y-1/2" />
                </div>

                <div className="space-y-3">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500 px-1">Detected Risks & Mitigations</h4>
                  <div className="space-y-2">
                    <RiskItem 
                      risk="Protocol Complexity Index: High" 
                      mitigation="Decentralize 20% of site visits via digital platform" 
                      severity="medium"
                    />
                    <RiskItem 
                      risk="Lattice Binding Variance" 
                      mitigation="Apply SMILES mutation from Molecule Lab sweep" 
                      severity="low"
                    />
                  </div>
                </div>

                <div className="p-6 rounded-[32px] bg-emerald-500/5 border border-emerald-500/20 border-dashed space-y-3">
                   <div className="flex items-center gap-2 text-success text-[10px] font-black uppercase tracking-widest">
                     <CheckCircle2 className="w-3.5 h-3.5" />
                     Agent Recommendation
                   </div>
                   <p className="text-xs text-slate-300 italic leading-relaxed">
                     Proceed to Pillar 4. The current TTE model maintains a <span className="text-emerald-400 font-bold">94% confidence interval</span> given the proposed remediation.
                   </p>
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="p-8 pt-4 border-t border-white/5 flex gap-3">
             <Button 
                variant="ghost" 
                onClick={() => setIsOpen(false)}
                className="flex-1 h-12 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white"
              >
                Dismiss
              </Button>
              {step > 0 && !isAnalyzing && (
                <Button 
                  className="flex-3 h-12 bg-indigo-500 hover:bg-indigo-400 text-white font-black text-[10px] uppercase tracking-widest rounded-2xl px-8 shadow-lg shadow-indigo-500/20"
                >
                  Apply Operational Optimization
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

function StatCard({ icon: Icon, label, value, color }: any) {
  return (
    <div className="p-6 rounded-[32px] bg-white/5 border border-white/10 group hover:border-white/20 transition-all text-left">
      <div className={cn(
        "w-10 h-10 rounded-2xl flex items-center justify-center mb-3",
        color === "indigo" ? "bg-indigo-500/10 text-indigo-500" : "bg-purple-500/10 text-purple-500"
      )}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="space-y-1">
        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{label}</span>
        <div className="text-xl font-black text-white italic tracking-tighter">{value}</div>
      </div>
    </div>
  )
}

function RiskItem({ risk, mitigation, severity }: { risk: string, mitigation: string, severity: 'low' | 'medium' | 'high' }) {
  const color = severity === 'high' ? 'rose' : severity === 'medium' ? 'amber' : 'emerald'
  return (
    <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 flex items-start gap-4 text-left group hover:bg-white/[0.04] transition-all">
      <div className={cn(
        "p-2 rounded-xl mt-0.5",
        severity === 'high' ? "bg-rose-500/10 text-destructive" : severity === 'medium' ? "bg-amber-500/10 text-warning" : "bg-emerald-500/10 text-success"
      )}>
        <AlertCircle className="w-4 h-4" />
      </div>
      <div className="space-y-1 flex-1">
        <div className="text-xs font-bold text-white uppercase tracking-tighter italic leading-none">{risk}</div>
        <div className="text-[10px] text-slate-500 leading-tight italic font-medium">{mitigation}</div>
      </div>
      <Badge className={cn(
        "text-[8px] font-black uppercase px-2 py-0 border-none",
        severity === 'high' ? "bg-rose-500/20 text-rose-400" : severity === 'medium' ? "bg-amber-500/20 text-amber-400" : "bg-emerald-500/20 text-emerald-400"
      )}>
        {severity}
      </Badge>
    </div>
  )
}
