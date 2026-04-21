"use client"

import React, { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  Zap, 
  Search, 
  TrendingUp, 
  AlertTriangle, 
  ShieldAlert, 
  Globe, 
  Lock, 
  Fingerprint,
  Radio,
  Clock,
  ExternalLink,
  Loader2
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/atomic/card"
import { Badge } from "@/components/atomic/badge"
import { Button } from "@/components/atomic/button"
import { cn } from "@/lib/utils"

interface Signal {
  id: string
  source: string
  type: "Patent" | "Trial" | "Paper"
  title: string
  impact: "High" | "Medium" | "Low"
  timestamp: number
  competitor: string
}

export function CompetitiveSignalCenter() {
  const [isActive, setIsActive] = useState(false)
  const [signals, setSignals] = useState<Signal[]>([])
  const [analyzingSignal, setAnalyzingSignal] = useState<string | null>(null)

  const MOCK_SIGNALS: Signal[] = [
    { id: "s1", source: "USPTO", type: "Patent", title: "Method for selective kinase inhibition in solid tumors", impact: "High", timestamp: Date.now() - 3600000, competitor: "PharmaCorp" },
    { id: "s2", source: "ClinicalTrials.gov", type: "Trial", title: "Phase 3 safety update - NCT059384", impact: "Medium", timestamp: Date.now() - 7200000, competitor: "BioInnovate" },
    { id: "s3", source: "PubMed", type: "Paper", title: "Next-gen delivery mechanisms for mRNA", impact: "High", timestamp: Date.now() - 86400000, competitor: "Genomix" },
  ]

  useEffect(() => {
    if (isActive && signals.length === 0) {
      let i = 0
      const interval = setInterval(() => {
        if (i < MOCK_SIGNALS.length) {
          setSignals(prev => [MOCK_SIGNALS[i], ...prev])
          i++
        } else {
          clearInterval(interval)
        }
      }, 1500)
      return () => clearInterval(interval)
    }
  }, [isActive])

  return (
    <div className="space-y-6">
      <Card className="bg-zinc-900/30 border-zinc-800 backdrop-blur-sm overflow-hidden relative">
        <div className={cn(
          "absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent transition-transform duration-[2000ms] ease-in-out",
          isActive ? "translate-x-0" : "-translate-x-full"
        )} />
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={cn(
                "p-2 rounded-lg transition-all",
                isActive ? "bg-cyan-500/20 text-cyan-500 animate-pulse" : "bg-zinc-800 text-zinc-600"
            )}>
              <Radio className="w-5 h-5" />
            </div>
            <div>
              <CardTitle className="text-sm font-bold tracking-tight uppercase">Live Signal Hunter</CardTitle>
              <div className="text-[10px] text-zinc-600 font-mono tracking-widest uppercase">
                {isActive ? "Deep Web Scanning Active" : "Pulse Monitoring Standby"}
              </div>
            </div>
          </div>
          <Button 
            onClick={() => setIsActive(!isActive)}
            variant={isActive ? "default" : "outline"}
            className={cn(
               "h-9 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
               isActive ? "bg-cyan-600 hover:bg-cyan-500 border-none px-6" : "border-zinc-800 text-zinc-500"
            )}
          >
            {isActive ? "Stop Hunter" : "Activate Pulse"}
          </Button>
        </CardHeader>
        <CardContent className="min-h-[300px] flex flex-col p-6">
          <AnimatePresence mode="popLayout">
            {signals.length === 0 ? (
               <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4 opacity-20">
                  <Globe className="w-12 h-12" />
                  <p className="text-[10px] font-mono uppercase tracking-[0.2em]">Awaiting Strategic Pulse</p>
               </div>
            ) : (
                <div className="space-y-4">
                    {signals.map((signal) => (
                        <motion.div
                            key={signal.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="p-4 rounded-2xl bg-black/40 border border-zinc-800/50 group hover:border-cyan-500/30 transition-all cursor-pointer"
                            onClick={() => setAnalyzingSignal(analyzingSignal === signal.id ? null : signal.id)}
                        >
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex flex-col gap-1 flex-1">
                                    <div className="flex items-center gap-2">
                                        <Badge variant="outline" className="bg-zinc-900 border-zinc-800 text-[9px] uppercase tracking-tighter h-5">
                                            {signal.type}
                                        </Badge>
                                        <span className="text-[10px] font-mono text-zinc-600">{signal.source}</span>
                                    </div>
                                    <h4 className="text-sm font-bold text-zinc-300 group-hover:text-zinc-100 transition-colors">{signal.title}</h4>
                                    <div className="flex items-center gap-3 mt-1 text-[10px] text-zinc-500 italic">
                                        <span className="font-bold text-cyan-500/80 uppercase">{signal.competitor}</span>
                                        <span>•</span>
                                        <div className="flex items-center gap-1">
                                            <Clock className="w-3 h-3" />
                                            {new Date(signal.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                    </div>
                                </div>
                                <div className={cn(
                                    "flex flex-col items-center justify-center p-2 rounded-xl border tabular-nums",
                                    signal.impact === 'High' ? "bg-rose-500/10 border-rose-500/20 text-destructive" : "bg-amber-500/10 border-amber-500/20 text-warning"
                                )}>
                                    <span className="text-[8px] font-black uppercase tracking-widest">Impact</span>
                                    <span className="text-xs font-black">{signal.impact}</span>
                                </div>
                            </div>

                            {analyzingSignal === signal.id && (
                                <motion.div 
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    className="mt-4 pt-4 border-t border-zinc-900 space-y-3"
                                >
                                    <div className="text-[10px] text-zinc-500 leading-relaxed italic">
                                        Agent Analysis: "The competitor's move towards kinase inhibition suggests a strategic pivot that overlaps with your Program's secondary indication focus. Recommended counter-filing in EU market."
                                    </div>
                                    <div className="flex gap-2">
                                        <Button size="sm" className="h-7 text-[9px] uppercase font-black bg-zinc-900 border border-zinc-800 hover:bg-zinc-800">
                                            Risk Mitigation
                                        </Button>
                                        <Button size="sm" className="h-7 text-[9px] uppercase font-black bg-cyan-600 hover:bg-cyan-500 border-none">
                                            Update War Map
                                        </Button>
                                    </div>
                                </motion.div>
                            )}
                        </motion.div>
                    ))}
                </div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>
      
      <div className="grid grid-cols-2 gap-4">
         <Card className="bg-zinc-900/50 border-zinc-800 p-4 flex flex-col items-center justify-center space-y-2">
            <Lock className="w-5 h-5 text-zinc-600" />
            <div className="text-[8px] uppercase tracking-widest text-zinc-500 font-black">Secure Signal Node</div>
            <div className="text-xs font-mono text-cyan-500/50">V02.ALPHA.ENC</div>
         </Card>
         <Card className="bg-zinc-900/50 border-zinc-800 p-4 flex flex-col items-center justify-center space-y-2">
            <Fingerprint className="w-5 h-5 text-zinc-600" />
            <div className="text-[8px] uppercase tracking-widest text-zinc-500 font-black">Auth Verified</div>
            <div className="text-xs font-mono text-success/50">IDENTITY: RAD-TEAM-01</div>
         </Card>
      </div>
    </div>
  )
}
