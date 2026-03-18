"use client"

import { useState } from "react"
import { 
  ScrollText, 
  UserSquare2, 
  Scale, 
  AlertOctagon, 
  MessageSquare, 
  ShieldCheck, 
  Zap, 
  FileSearch,
  ChevronRight,
  TrendingDown,
  Lock,
  RefreshCw,
  Clock,
  ExternalLink
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { useToast } from "@/components/ui/toast"
import { cn } from "@/lib/utils"

import { useProgram } from "@/context/program-context"
import Link from "next/link"
import { RemediationArchitect } from "./remediation-architect"

export default function RedTeamPage() {
  const { showToast } = useToast()
  const { activeProgram, updateProgram } = useProgram()
  const [isSimulating, setIsSimulating] = useState(false)
  const [showResults, setShowResults] = useState(false)
  const [simulationStep, setSimulationStep] = useState(0)

  const steps = [
    "Initializing Adversarial Personas...",
    "The Skeptic: Scrutinizing primary endpoint methodology...",
    "The Advocate: Curing gaps with RWE supplements...",
    "Calculating Evidence Fragility Score...",
    "Finalizing Adjudication Report..."
  ]

  const [activeCase, setActiveCase] = useState<string>("New Application")

  const DEBATE_SCENARIOS: Record<string, any> = {
    "Vioxx / VIGOR": {
      skeptic: "'I challenge the statistical handling of the secondary survival endpoint. Without accounting for Treatment After Progression, your hazard ratio is artificially inflated.'",
      advocate: "'RWE supplement shows that 92% of control group switched to the experimental arm. We applied IPCW adjustment to preserve accuracy.'",
      landmine: "CRITICAL GAP IDENTIFIED: Missing Sensitivity Analysis for Crossover Confounders",
      readiness: 22,
      fragility: 0.8
    },
    "Avandia / TZD": {
      skeptic: "'The signal for myocardial ischemia in the 42-trial meta-analysis is undeniable. Your submission ignores the class-wide heart failure risks.'",
      advocate: "'The RECORD trial confirms no statistically significant increase in cardiovascular death. The benefit-risk remains positive for glycemic control.'",
      landmine: "BLACK BOX WARNING PREDICTION: CHF & Myocardial Ischemia risks detected.",
      readiness: 41,
      fragility: 1.2
    },
    "New Application": {
      skeptic: "'The study population lacks geriatric diversity. How can we ensure the PK/PD profile holds for 75+ cohorts?'",
      advocate: "'We are supplementing with a geriatric real-world cohort from the Helix Evidence Center to bridge the gap.'",
      landmine: "DATA GAP: Geriatric PK/PD stratification insufficient.",
      readiness: 68,
      fragility: 4.2
    }
  }

  const currentDebate = DEBATE_SCENARIOS[activeCase] || DEBATE_SCENARIOS["New Application"]

  const handleRunSimulation = () => {
    setIsSimulating(true)
    setShowResults(false)
    setSimulationStep(0)
    
    // Simulate step progress
    const interval = setInterval(() => {
      setSimulationStep(prev => {
        if (prev >= steps.length - 1) {
          clearInterval(interval)
          return prev
        }
        return prev + 1
      })
    }, 1000)

    setTimeout(() => {
      setIsSimulating(false)
      setShowResults(true)

      if (activeProgram) {
        updateProgram(activeProgram.id, {
          fragilityIndex: currentDebate.fragility,
          regulatoryGaps: [currentDebate.landmine],
          stage: "evidence"
        })
      }

      showToast({
        title: "Simulation Complete",
        type: activeCase === "New Application" ? "info" : "error",
        description: `Adversarial review for ${activeCase} finalized. Program updated.`,
      })
    }, 5500)
  }

  return (
    <div className="flex-1 flex flex-col p-8 bg-black text-zinc-100 overflow-y-auto min-h-screen">
      <div className="flex items-center justify-between mb-10">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-rose-500 font-mono text-sm tracking-tighter uppercase mb-1">
            <ScrollText className="w-4 h-4" />
            <span>Regulatory Red Team (Adversarial Adjudication)</span>
          </div>
          <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-zinc-100 to-zinc-500 bg-clip-text text-transparent">
            Regulatory War Room
          </h1>
          <p className="text-zinc-500 max-w-2xl">
            Stress-test your submission strategy by simulating an adversarial debate between a virtual regulator and a virtual sponsor.
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="border-zinc-800 bg-zinc-900/50">
            <Lock className="w-4 h-4 mr-2" />
            Lock Strategy
          </Button>
          <Button 
            onClick={handleRunSimulation} 
            disabled={isSimulating}
            className="bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-900/20"
          >
            {isSimulating ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <ScrollText className="w-4 h-4 mr-2" />}
            {isSimulating ? "Simulating Debate..." : "Launch Adversarial Review"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-8">
        {/* Left: The Debate Panel */}
        <div className="col-span-12 lg:col-span-8 space-y-6">
          <Card className="bg-zinc-900/30 border-zinc-800 backdrop-blur-sm overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-rose-500/5 to-transparent pointer-events-none" />
            <CardHeader className="flex flex-row items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex flex-col gap-2">
                   <div className="flex -space-x-3">
                    <div className="w-10 h-10 rounded-full bg-rose-950 border-2 border-zinc-900 flex items-center justify-center">
                      <UserSquare2 className="w-5 h-5 text-rose-500" />
                    </div>
                    <div className="w-10 h-10 rounded-full bg-cyan-950 border-2 border-zinc-900 flex items-center justify-center">
                      <UserSquare2 className="w-5 h-5 text-cyan-500" />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {Object.keys(DEBATE_SCENARIOS).map((name) => (
                      <Badge 
                        key={name}
                        onClick={() => setActiveCase(name)}
                        variant="outline" 
                        className={cn(
                          "cursor-pointer px-2 py-0.5 text-[10px]",
                          activeCase === name ? "bg-rose-500/20 border-rose-500 text-rose-300" : "bg-zinc-900 border-zinc-800 text-zinc-600 hover:text-zinc-300"
                        )}
                      >
                        {name}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <CardTitle className="text-lg">Adversarial Adjudication</CardTitle>
                  <CardDescription className="text-zinc-500">Skeptic vs. Advocate Debate Session</CardDescription>
                </div>
              </div>
              <Badge variant="outline" className={cn(
                "border-rose-900 bg-rose-950/30 text-rose-400 capitalize",
                isSimulating && "animate-pulse"
              )}>
                {isSimulating ? "Active Session" : showResults ? "Session Closed" : "Awaiting Launch"}
              </Badge>
            </CardHeader>
            <CardContent className="min-h-[400px] flex flex-col">
              {isSimulating ? (
                <div className="flex-1 flex flex-col items-center justify-center bg-black/40 rounded-2xl border border-zinc-800 m-4 p-8">
                  <div className="w-64 space-y-4 text-center">
                    <p className="text-sm font-mono text-rose-500 animate-pulse">{steps[simulationStep]}</p>
                    <Progress value={(simulationStep + 1) * (100 / steps.length)} className="h-1 bg-zinc-900" indicatorClassName="bg-rose-600" />
                  </div>
                </div>
              ) : showResults ? (
                <div className="space-y-4 p-4 font-mono text-xs overflow-y-auto max-h-[500px]">
            <div className="flex gap-4 p-4 rounded-xl bg-rose-950/10 border border-rose-900/20">
                    <span className="text-rose-500 font-bold">[Skeptic]</span>
                    <p className="text-zinc-400 leading-relaxed italic">
                      {currentDebate.skeptic}
                    </p>
                  </div>
                  <div className="flex gap-4 p-4 rounded-xl bg-cyan-950/10 border border-cyan-900/20 ml-8">
                    <span className="text-cyan-500 font-bold">[Advocate]</span>
                    <p className="text-zinc-400 leading-relaxed">
                      {currentDebate.advocate}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800 flex items-center justify-center gap-2 text-rose-500 animate-in fade-in zoom-in duration-500">
                    <AlertOctagon className="w-4 h-4" />
                    <span>{currentDebate.landmine}</span>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-zinc-700 space-y-4">
                  <div className="w-16 h-16 rounded-full border-2 border-zinc-900 flex items-center justify-center bg-zinc-950">
                    <MessageSquare className="w-8 h-8" />
                  </div>
                  <p className="text-sm italic">Input eCTD Draft to initiate debate.</p>
                </div>
              )}
            </CardContent>
          </Card>

          {showResults && (
            <div className="grid grid-cols-2 gap-6">
              <Card className="bg-zinc-900/50 border-zinc-800">
                <CardHeader>
                  <CardTitle className="text-sm flex items-center gap-2">
                    <FileSearch className="w-4 h-4 text-rose-500" />
                    Regulatory War-Map
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                   {[
                    { label: "CRL Probability", value: 32, status: "warning" },
                    { label: "Review Speed Risk", value: 58, status: "critical" },
                  ].map((item, i) => (
                    <div key={i} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-zinc-500 uppercase tracking-widest">{item.label}</span>
                        <span className="font-mono">{item.value}%</span>
                      </div>
                      <Progress value={item.value} className="h-1 bg-zinc-800" indicatorClassName={item.status === 'critical' ? 'bg-rose-500' : 'bg-amber-500'} />
                    </div>
                  ))}
                </CardContent>
              </Card>
              <Card className="bg-zinc-900/50 border-zinc-800">
                <CardHeader>
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Scale className="w-4 h-4 text-cyan-500" />
                    Evidence Fragility
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-3xl font-bold font-mono text-zinc-100">{currentDebate.fragility}</div>
                    <div className="text-[10px] uppercase text-zinc-600 tracking-tighter mt-1 italic">Fragility Index ({currentDebate.fragility < 2 ? "High Risk" : "Low Risk"})</div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        {/* Right: Submission Health & Gaps */}
        <div className="col-span-12 lg:col-span-4 space-y-6">
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardHeader>
              <CardTitle className="text-lg">Readiness Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-8">
              <div className="flex flex-col items-center">
                <div className="relative w-40 h-40 flex items-center justify-center">
                   <svg className="w-full h-full -rotate-90">
                    <circle cx="80" cy="80" r="70" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-zinc-900" />
                    <circle cx="80" cy="80" r="70" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray="440" strokeDashoffset={440 - (440 * (showResults ? currentDebate.readiness : 0)) / 100} className="text-rose-500 transition-all duration-1000 ease-in-out" />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-4xl font-mono font-bold">{showResults ? currentDebate.readiness : "--"}%</span>
                    <span className="text-[10px] font-mono text-zinc-600 uppercase tracking-widest">Confidence</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="text-xs font-mono uppercase text-zinc-500 border-b border-zinc-800 pb-2">Identified Landmines</div>
                {[
                  { title: "Missing Sensitivity", level: "Critical", icon: AlertOctagon },
                  { title: "Subgroup Sparsity", level: "Warning", icon: TrendingDown },
                  { title: "Source Verifiability", level: "Moderate", icon: ShieldCheck },
                ].map((gap, i) => (
                  <div key={i} className="flex justify-between items-center group cursor-pointer">
                    <div className="flex items-center gap-3">
                      <gap.icon className={cn(
                        "w-4 h-4",
                        gap.level === 'Critical' ? 'text-rose-500' : gap.level === 'Warning' ? 'text-amber-500' : 'text-emerald-500'
                      )} />
                      <span className="text-sm text-zinc-400 group-hover:text-zinc-100 transition-colors">{gap.title}</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-zinc-800 group-hover:text-zinc-500" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-rose-950/20 to-black border-zinc-800">
            <CardHeader>
              <CardTitle className="text-xs font-mono tracking-[0.2em] text-rose-500 uppercase">Red Team Briefing</CardTitle>
            </CardHeader>
            <CardContent>
               <p className="text-sm text-zinc-400 leading-relaxed mb-6">
                "We found the 'Soft Underbelly' of your submission in Chapter 2.5 of the Clinical Summary. The Regulator agent's skepticism of the crossover adjustment is a known friction point for this FDA office."
              </p>
              <div className="space-y-3">
                <Button variant="outline" className="w-full border-rose-900/50 bg-rose-950/10 text-rose-500 hover:bg-rose-950/30">
                  Generate Gap Report
                </Button>
                {showResults && (
                  <RemediationArchitect gap={currentDebate.landmine} />
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
