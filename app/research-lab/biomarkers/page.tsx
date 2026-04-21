"use client"

import React, { useState, useEffect } from "react"
import { 
  Dna, 
  Target, 
  Layers, 
  Search, 
  Filter, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle,
  Activity,
  Zap,
  ChevronRight,
  Database,
  ShieldCheck,
  FlaskConical,
  BarChart4,
  ScrollText
} from "lucide-react"
import { Button } from "@/components/atomic/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/atomic/card"
import { Input } from "@/components/atomic/input"
import { Badge } from "@/components/atomic/badge"
import { Progress } from "@/components/atomic/progress"
import { useFeedback } from "@/lib/hooks/use-feedback"
import { InlineStatus } from "@/components/atomic/inline-status"
import { useProgram } from "@/context/program-context"
import Link from "next/link"
import { cn } from "@/lib/utils"

// Mock Data for the Biomarker Matrix (Inspired by Knolscapes)
const TARGET_INSIGHTS = [
  { target: "HER2", tumor: "Breast Cancer", outcome: "PFS Improvement", score: 85, evidence: "High" },
  { target: "EGFR", tumor: "NSCLC", outcome: "Overall Survival", score: 92, evidence: "Robust" },
  { target: "VEGF", tumor: "Renal Cell", outcome: "Response Rate", score: 78, evidence: "Moderate" },
  { target: "PD-L1", tumor: "Melanoma", outcome: "Durable Response", score: 88, evidence: "Robust" },
  { target: "BRCA1", tumor: "Ovarian", outcome: "Safety/Toxicity", score: 64, evidence: "Mixed" },
]

export default function BiomarkerExplorerPage() {
  const feedback = useFeedback()
  const { activeProgram, updateProgram } = useProgram()
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedTarget, setSelectedTarget] = useState<any>(null)
  const [isSyncing, setIsSyncing] = useState(false)

  // Sync with Active Program on load
  useEffect(() => {
    if (activeProgram?.targetProfile) {
      const match = TARGET_INSIGHTS.find(t => t.target === activeProgram.targetProfile?.symbol)
      if (match) setSelectedTarget(match)
    }
  }, [activeProgram])

  const handleSyncToProgram = () => {
    if (!activeProgram) {
      feedback.setError("No Active Program: Please select a program from the dashboard first.")
      return
    }

    if (!selectedTarget) return

    setIsSyncing(true)
    // Simulate API lookup/analysis
    setTimeout(() => {
      updateProgram(activeProgram.id, {
        targetProfile: {
          symbol: selectedTarget.target,
          tumorType: selectedTarget.tumor,
          mechanism: "Competitive Inhibition"
        },
        biomarkers: ["High Expression", "Mutation Signature"],
        stage: "safety", // Progress to next stage (Safety Oracle)
        lastSyncAt: Date.now()
      })
      
      feedback.setSuccess(`Nexus Sync Complete: Target ${selectedTarget.target} synced to Program: ${activeProgram.name}`)
      setIsSyncing(false)
    }, 1200)
  }

  return (
    <div className="flex-1 space-y-8 p-8 pt-6 min-h-screen bg-background text-foreground overflow-y-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-primary to-muted-foreground bg-clip-text text-transparent uppercase">
              Biomarker Sentinel
            </h2>
            <p className="text-muted-foreground text-sm font-medium">
              Living knowledge mapping for target-tumor-outcome differentiation.
            </p>
          </div>
          <div className="flex items-center">
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 font-bold px-4 py-1.5 uppercase tracking-widest text-[10px]">
              Nexus Live
            </Badge>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
          {/* Search & Landscape Panel */}
          <Card className="col-span-3 glass-premium border-border/50">
            <CardHeader>
              <CardTitle className="text-foreground flex items-center gap-2">
                <Search className="w-4 h-4 text-primary" />
                Target Landscape
              </CardTitle>
              <CardDescription className="text-zinc-500">
                Search global trial data for competitive positioning.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-zinc-500" />
                  <Input 
                    placeholder="Search by Gene, Protein, or MoA..." 
                    className="pl-8 bg-zinc-900/50 border-zinc-800 text-zinc-100 placeholder:text-zinc-600"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  {TARGET_INSIGHTS.map((item) => (
                    <div 
                      key={item.target}
                      onClick={() => setSelectedTarget(item)}
                      className={cn(
                        "group flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all duration-200",
                        selectedTarget?.target === item.target 
                          ? "bg-cyan-950/30 border-cyan-500/50" 
                          : "bg-zinc-900/30 border-zinc-800 hover:border-zinc-700"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded bg-zinc-800 flex items-center justify-center group-hover:bg-cyan-950 transition-colors">
                          <Target className="w-4 h-4 text-cyan-500" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-zinc-100">{item.target}</p>
                          <p className="text-[10px] text-zinc-500">{item.tumor}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge variant="outline" className="text-[10px] bg-zinc-900/50 text-zinc-400 border-zinc-800">
                          {item.evidence}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Analysis & Nexus Sync Panel */}
          <Card className="col-span-4 bg-zinc-950/50 border-zinc-900 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-zinc-100 flex items-center gap-2">
                  <Dna className="w-4 h-4 text-destructive" />
                  Differentiation Profile
                </CardTitle>
                <CardDescription className="text-zinc-500">
                  Visualizing clinical impact and MOA alignment.
                </CardDescription>
              </div>
              {activeProgram && (
                <Badge className="bg-rose-500/10 text-rose-400 border-rose-500/50 gap-1">
                  <Activity className="w-3 h-3" />
                  {activeProgram.name}
                </Badge>
              )}
            </CardHeader>
            <CardContent>
              {selectedTarget ? (
                <div className="space-y-6">
                  {/* Stats Grid */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800 space-y-1">
                      <p className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">Outcome Score</p>
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-black text-cyan-400">{selectedTarget.score}%</span>
                        <span className="text-[10px] text-green-500 leading-none">↑ 4.2%</span>
                      </div>
                      <Progress value={selectedTarget.score} className="h-1 bg-zinc-800" />
                    </div>
                    <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800 space-y-1">
                      <p className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">Clinical Impact</p>
                      <p className="text-sm font-bold text-zinc-100">{selectedTarget.outcome}</p>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4].map(i => <div key={i} className="h-1 w-4 rounded-full bg-rose-500/50" />)}
                        <div className="h-1 w-4 rounded-full bg-zinc-800" />
                      </div>
                    </div>
                  </div>

                  {/* Knowledge Matrix */}
                  <div className="space-y-3">
                    <p className="text-xs font-bold text-zinc-400 flex items-center gap-2">
                      <Layers className="w-3 h-3" />
                      Target-Tumor Rationalization
                    </p>
                    <div className="rounded-xl border border-zinc-800 bg-zinc-900/20 overflow-hidden">
                      <table className="w-full text-xs">
                        <thead className="bg-zinc-900/50 text-zinc-500 text-left">
                          <tr>
                            <th className="p-3 font-medium">Mechanism</th>
                            <th className="p-3 font-medium">Success Prob.</th>
                            <th className="p-3 font-medium">Regulatory Gap</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-800">
                          <tr>
                            <td className="p-3 text-zinc-300">MoA Invalidation</td>
                            <td className="p-3 text-zinc-100 font-bold">High (0.84)</td>
                            <td className="p-3"><Badge className="bg-amber-500/10 text-warning border-amber-500/50 text-[10px]">Moderate</Badge></td>
                          </tr>
                          <tr>
                            <td className="p-3 text-zinc-300">Biomarker Strat.</td>
                            <td className="p-3 text-zinc-100 font-bold">Extreme (0.92)</td>
                            <td className="p-3"><Badge className="bg-green-500/10 text-green-500 border-green-500/50 text-[10px]">Cleared</Badge></td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Nexus Action */}
                  <div className="pt-4 space-y-3">
                    <Button 
                      onClick={handleSyncToProgram}
                      disabled={isSyncing}
                      className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold h-12 gap-2 shadow-[0_0_20px_rgba(8,145,178,0.4)]"
                    >
                      {isSyncing ? (
                        <Activity className="w-4 h-4 animate-spin" />
                      ) : (
                        <Zap className="w-4 h-4" />
                      )}
                      Sync Target Insights to Program
                     </Button>
                    <InlineStatus feedback={feedback.feedback} />
                    <Link href="/research-lab/oracle" className="block">
                      <Button variant="outline" className="w-full border-zinc-800 bg-transparent hover:bg-zinc-900 text-zinc-400 text-xs py-2 gap-2 h-10">
                        Continue to Safety Oracle
                        <ChevronRight className="w-3 h-3" />
                      </Button>
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-zinc-900 flex items-center justify-center">
                    <Target className="w-8 h-8 text-zinc-700" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-zinc-300 font-bold">No Target Selected</p>
                    <p className="text-xs text-zinc-500 max-w-[200px]">Select a target from the landscape to view deep-dive clinical differentiation.</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

          {/* Genomic Divergence Matrix */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           <Card className="col-span-2 glass-premium border-border/50 overflow-hidden relative group">
              <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                 <Dna className="w-32 h-32 text-primary" />
              </div>
              <CardHeader className="border-b border-border/10 pb-6">
                 <div className="flex items-center justify-between">
                    <div className="space-y-1 text-left">
                       <h3 className="text-sm font-extrabold uppercase tracking-widest text-primary">Genomic Divergence Map</h3>
                       <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-tight">Identifying regulatory white spaces and orphan indication opportunities.</p>
                    </div>
                    <Button variant="outline" className="h-8 text-[10px] border-border/50 bg-background/50 rounded-lg uppercase tracking-widest font-bold">
                       Scan Global Registries
                    </Button>
                 </div>
              </CardHeader>
              <CardContent className="p-8">
                 <div className="grid grid-cols-3 gap-8">
                    {[
                       { tumor: "Uveal Melanoma", scarcity: 0.92, demand: "High", competition: "Low" },
                       { tumor: "Cholangiocarcinoma", scarcity: 0.84, demand: "Extreme", competition: "Mixed" },
                       { tumor: "Merkel Cell", scarcity: 0.78, demand: "Moderate", competition: "Low" }
                    ].map((item, i) => (
                       <div key={i} className="p-5 rounded-2xl bg-black border border-zinc-900 hover:border-cyan-500/30 transition-all group/item shadow-2xl relative overflow-hidden">
                          <div className="space-y-4 relative z-10 text-left">
                             <div className="flex justify-between items-start">
                                <span className={cn(
                                   "px-2 py-0.5 rounded text-[8px] font-black uppercase",
                                   item.competition === 'Low' ? "bg-success/10 text-success" : "bg-warning/10 text-warning"
                                )}>
                                   Comp: {item.competition}
                                </span>
                                <span className="text-[9px] font-mono text-primary font-extrabold tracking-tighter">{item.scarcity} Scarcity</span>
                             </div>
                             <div className="space-y-1">
                                <h4 className="text-xs font-bold text-foreground uppercase tracking-tight">{item.tumor}</h4>
                                <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-widest leading-none">Market Demand: {item.demand}</p>
                             </div>
                             <Button size="sm" className="w-full h-8 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 group-hover/item:text-primary group-hover/item:bg-primary/10 text-[9px] font-black uppercase tracking-widest rounded-lg border border-transparent group-hover/item:border-primary/30">
                                Pivot to {item.tumor.split(' ')[0]}
                             </Button>
                          </div>
                          <div className="absolute -bottom-6 -right-6 w-16 h-16 bg-primary/5 rounded-full blur-2xl group-hover/item:scale-150 transition-transform" />
                       </div>
                    ))}
                 </div>
              </CardContent>
           </Card>

            <Card className="glass-premium border-border/50 p-8 flex flex-col justify-between group overflow-hidden relative">
              <div className="space-y-6 relative z-10">
                 <div className="w-12 h-12 rounded-2xl bg-destructive/10 flex items-center justify-center border border-destructive/20 mb-4">
                    <Activity className="w-6 h-6 text-destructive" />
                 </div>
                 <div className="space-y-2 text-left">
                    <h3 className="text-lg font-extrabold uppercase tracking-tight text-foreground flex items-center gap-2">
                       Indication Moat
                       <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/30 text-[9px] font-bold">Strong</Badge>
                    </h3>
                    <p className="text-xs text-muted-foreground font-medium leading-relaxed">
                       Current candidate shows <span className="text-foreground font-bold">88% target alignment</span> in orphan cohorts with &lt; 5 competitors globally.
                    </p>
                 </div>
                 <div className="p-4 rounded-xl bg-background border border-border/50 space-y-4">
                    <div className="flex justify-between items-center">
                       <span className="text-[10px] text-muted-foreground font-extrabold uppercase tracking-widest text-left">Priority Score</span>
                       <span className="text-xl font-mono font-extrabold text-destructive tracking-tighter">0.94</span>
                    </div>
                    <div className="flex gap-1 h-1.5">
                       {[1,1,1,1,1,1,1,1,1,0].map((v, i) => (
                          <div key={i} className={cn(
                             "flex-1 rounded-sm transition-all",
                             v === 1 ? "bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.3)]" : "bg-zinc-900"
                          )} />
                       ))}
                    </div>
                 </div>
              </div>
              <Button className="w-full bg-rose-600/10 hover:bg-rose-600/20 text-destructive border border-rose-500/40 font-black text-[10px] uppercase tracking-widest h-12 rounded-xl mt-8 relative z-10">
                 Generate Differentiation Strategy
              </Button>
              <Activity className="absolute -bottom-10 -right-10 w-32 h-32 text-destructive/5 group-hover:scale-125 transition-transform duration-1000" />
           </Card>
        </div>

        {/* Global Landscape Matrix (Bottom) */}
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { title: "Indication Burden", icon: Database, value: "124.5k Patients", color: "text-blue-500" },
            { title: "HEOR Confidence", icon: ShieldCheck, value: "High (0.88)", color: "text-success" },
            { title: "Market Ghosting", icon: FlaskConical, value: "3 Active Trials", color: "text-warning" },
          ].map((stat) => (
            <div key={stat.title} className="p-4 rounded-xl bg-zinc-950/50 border border-zinc-900 flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-zinc-900 flex items-center justify-center">
                <stat.icon className={cn("w-5 h-5", stat.color)} />
              </div>
              <div>
                <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-tighter">{stat.title}</p>
                <p className="text-sm font-bold text-zinc-100">{stat.value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
  )
}
