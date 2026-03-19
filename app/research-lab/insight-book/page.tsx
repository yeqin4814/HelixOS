"use client"

import React, { useState, useEffect } from "react"
import { 
  BookOpen, 
  ScrollText, 
  Download, 
  Share2, 
  CheckCircle2, 
  AlertCircle,
  Activity,
  Zap,
  ChevronRight,
  ShieldAlert,
  Dna,
  FlaskConical,
  Target,
  Users,
  MessageSquare,
  FileText,
  Printer,
  History,
  TrendingUp
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { useToast } from "@/components/ui/toast"
import { useProgram } from "@/context/program-context"
import { cn } from "@/lib/utils"
import { IntegrityAuditor } from "./integrity-auditor"

export default function InsightBookPage() {
  const { showToast } = useToast()
  const { activeProgram } = useProgram()
  const [isSynthesizing, setIsSynthesizing] = useState(false)
  const [lastGenerated, setLastGenerated] = useState<number | null>(null)

  const handleGenerateManuscript = () => {
    setIsSynthesizing(true)
    setTimeout(() => {
      setLastGenerated(Date.now())
      showToast({
        title: "Dossier Synthesized",
        description: "Scientific Rationale has been updated with the latest Nexus insights.",
        type: "success"
      })
      setIsSynthesizing(false)
    }, 2000)
  }

  if (!activeProgram) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 bg-black text-zinc-500">
        <div className="w-20 h-20 rounded-full bg-zinc-900 flex items-center justify-center mb-6">
          <BookOpen className="w-10 h-10 text-zinc-800" />
        </div>
        <h2 className="text-xl font-bold text-zinc-300 mb-2">No Active Program</h2>
        <p className="text-sm max-w-sm text-center mb-6 text-zinc-500">
          The Insight Book requires an active research program to synthesize living knowledge.
        </p>
        <Button variant="outline" className="border-zinc-800 hover:bg-zinc-900">
          Go to Dashboard
        </Button>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col p-8 bg-zinc-950 text-zinc-100 overflow-y-auto min-h-screen">
       <div className="flex items-center justify-between mb-10">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-emerald-500 font-mono text-sm tracking-tighter uppercase mb-1">
            <BookOpen className="w-4 h-4" />
            <span>Living Knowledge Platform (The Insight Book)</span>
          </div>
          <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-white to-zinc-600 bg-clip-text text-transparent">
            Scientific Rationale
          </h1>
          <p className="text-zinc-500 max-w-2xl">
            Autonomous synthesis of cross-module insights into a unified, evidence-based research dossier.
          </p>
        </div>
        <div className="flex gap-3">
          <Button 
            onClick={handleGenerateManuscript} 
            disabled={isSynthesizing}
            className="bg-emerald-600 hover:bg-emerald-500 text-white gap-2 font-bold px-6 h-12 rounded-xl shadow-[0_0_20px_rgba(16,185,129,0.3)]"
          >
            {isSynthesizing ? (
               <Activity className="w-4 h-4 animate-spin" />
            ) : (
               <ScrollText className="w-4 h-4" />
            )}
            {lastGenerated ? "Update Dossier" : "Synthesize Dossier"}
          </Button>
          <Button variant="outline" size="icon" className="w-12 h-12 rounded-xl border-zinc-800 hover:bg-zinc-900">
            <Printer className="w-5 h-5 text-zinc-400" />
          </Button>
          <Button variant="outline" size="icon" className="w-12 h-12 rounded-xl border-zinc-800 hover:bg-zinc-900">
            <Share2 className="w-5 h-5 text-zinc-400" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-8">
        {/* Left: The Manuscript */}
        <div className="col-span-12 lg:col-span-8 space-y-8">
           <Card className="bg-zinc-900/30 border-zinc-800 backdrop-blur-md overflow-hidden min-h-[800px]">
             <div className="p-12 space-y-12">
                {/* Title Section */}
                <div className="space-y-4 text-center pb-8 border-b border-zinc-800/50">
                   <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/50 text-[10px] uppercase tracking-widest px-3 py-1">
                     Internal Confidential | Research Dossier
                   </Badge>
                   <h2 className="text-3xl font-serif text-white italic">
                     Therapeutic Rationale for {activeProgram.candidateName} in {activeProgram.targetProfile?.tumorType || "Targeted Oncology"}
                   </h2>
                   <div className="flex items-center justify-center gap-6 text-[11px] text-zinc-500 font-mono uppercase">
                      <span>Ref: {activeProgram.id.slice(0,8).toUpperCase()}</span>
                      <span>Status: {activeProgram.stage.toUpperCase()}</span>
                      <span>Sync: {lastGenerated ? new Date(lastGenerated).toLocaleTimeString() : "Pending"}</span>
                   </div>
                </div>

                {/* Section 1: Molecular Architecture */}
                <section className="space-y-6">
                   <div className="flex items-center gap-3 text-emerald-400 text-xs font-bold uppercase tracking-widest">
                      <div className="w-6 h-6 rounded bg-emerald-950/50 flex items-center justify-center border border-emerald-500/30">1</div>
                      Molecular Design & Affinity
                   </div>
                   <div className="grid grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <p className="text-sm text-zinc-400 leading-relaxed font-serif italic">
                          Candidate <span className="text-zinc-100 font-bold">{activeProgram.candidateName}</span> (SMILES: <code className="text-[10px] bg-black p-1 rounded text-zinc-500">{activeProgram.smiles || "N/A"}</code>) was optimized using decentralized quantum geometry solvers. 
                          Preliminary binding assays indicate a potent affinity profile.
                        </p>
                        <div className="p-4 rounded-xl bg-black/40 border border-zinc-800 space-y-2">
                           <div className="flex justify-between text-[10px] text-zinc-500 uppercase">
                              <span>Binding Affinity</span>
                              <span>Target Score</span>
                           </div>
                           <div className="flex items-baseline gap-2">
                              <span className="text-2xl font-mono text-white">{activeProgram.bindingAffinity || "---"} kcal/mol</span>
                              <span className="text-xs text-emerald-500">↑ Optimized</span>
                           </div>
                        </div>
                      </div>
                      <div className="aspect-square rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-center relative group overflow-hidden">
                        <FlaskConical className="w-12 h-12 text-zinc-800 group-hover:text-emerald-500 transition-colors" />
                        <div className="absolute inset-x-0 bottom-0 p-3 bg-zinc-900/80 backdrop-blur-sm border-t border-zinc-800 text-[9px] text-zinc-500 font-mono uppercase text-center">
                           3D Lattice Projection: {activeProgram.candidateName}
                        </div>
                      </div>
                   </div>
                </section>

                {/* Section 2: Biomarker Sentinel Insights */}
                <section className="space-y-6">
                   <div className="flex items-center gap-3 text-cyan-400 text-xs font-bold uppercase tracking-widest">
                      <div className="w-6 h-6 rounded bg-cyan-950/50 flex items-center justify-center border border-cyan-500/30">2</div>
                      Genomic Differentiation & Target Alignment
                   </div>
                   <div className="p-6 rounded-xl bg-cyan-950/10 border border-cyan-500/20 space-y-4">
                      {activeProgram.targetProfile ? (
                        <>
                          <div className="flex justify-between">
                            <div className="space-y-1">
                               <p className="text-[10px] text-cyan-500 font-bold uppercase">Mapping Target</p>
                               <p className="text-lg font-bold text-white uppercase italic tracking-wider">{activeProgram.targetProfile.symbol}</p>
                            </div>
                            <div className="text-right space-y-1">
                               <p className="text-[10px] text-cyan-500 font-bold uppercase">Mechanism</p>
                               <p className="text-sm text-zinc-300 font-mono">{activeProgram.targetProfile.mechanism}</p>
                            </div>
                          </div>
                          <div className="space-y-3">
                            <p className="text-[10px] text-zinc-500 font-bold uppercase">Companion Biomarkers</p>
                            <div className="flex gap-2">
                               {activeProgram.biomarkers?.map(b => (
                                 <Badge key={b} variant="outline" className="bg-cyan-950/40 border-cyan-800 text-cyan-400 text-[10px]">
                                   {b}
                                 </Badge>
                               ))}
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="py-4 text-center">
                           <p className="text-xs text-zinc-600 italic">No biomarker data synced. Run Biomarker Sentinel to populate these insights.</p>
                        </div>
                      )}
                   </div>
                </section>

                {/* Section 3: Risk & Safety Synthesis */}
                <section className="space-y-6">
                   <div className="flex items-center gap-3 text-amber-500 text-xs font-bold uppercase tracking-widest">
                      <div className="w-6 h-6 rounded bg-amber-950/50 flex items-center justify-center border border-amber-500/30">3</div>
                      Safety Oracle & Regulatory Prediction
                   </div>
                   <div className="grid grid-cols-3 gap-4">
                      <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-900 space-y-2">
                        <p className="text-[9px] text-zinc-600 uppercase font-black">Liver Tox (AI)</p>
                        <div className="text-xl font-mono text-zinc-100">Low</div>
                        <Progress value={20} className="h-1 bg-zinc-800" indicatorClassName="bg-green-500" />
                      </div>
                      <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-900 space-y-2">
                        <p className="text-[9px] text-zinc-600 uppercase font-black">Cardiac (hERG)</p>
                        <div className="text-xl font-mono text-zinc-100">Medium</div>
                        <Progress value={45} className="h-1 bg-zinc-800" indicatorClassName="bg-amber-500" />
                      </div>
                      <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-900 space-y-2">
                        <p className="text-[9px] text-zinc-600 uppercase font-black">ADME Predicted</p>
                        <div className="text-xl font-mono text-zinc-100 italic">Optimized</div>
                        <ShieldCheck className="w-4 h-4 text-emerald-500" />
                      </div>
                   </div>
                </section>

                {/* Section 4: Red Team Verification */}
                <section className="space-y-6 text-slate-400">
                   <div className="flex items-center gap-3 text-rose-500 text-xs font-bold uppercase tracking-widest">
                      <div className="w-6 h-6 rounded bg-rose-950/50 flex items-center justify-center border border-rose-500/30">4</div>
                      Red Team Defense & Adversarial Review
                   </div>
                   <div className="p-6 rounded-xl border border-rose-950 bg-rose-950/5 space-y-4">
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-full bg-rose-500/20 flex items-center justify-center shrink-0">
                          <MessageSquare className="w-5 h-5 text-rose-500" />
                        </div>
                        <div className="space-y-2">
                           <p className="text-sm font-bold text-white">Adversarial Review Summary</p>
                           <p className="text-xs text-zinc-500 leading-relaxed font-serif italic">
                             "The candidate shows a robust competitive moat in the second-line setting. However, regulatory paths are narrowing due to standard-of-care updates. Evidence fragility is within acceptable tolerance for accelerated filing."
                           </p>
                        </div>
                      </div>
                   </div>
                </section>

                {/* Section 5: Market Foresight & Competitive Intelligence */}
                <section className="space-y-6">
                   <div className="flex items-center gap-3 text-orange-500 text-xs font-bold uppercase tracking-widest">
                      <div className="w-6 h-6 rounded bg-orange-950/50 flex items-center justify-center border border-orange-500/30">5</div>
                      Market Foresight & Competitive Hub
                   </div>
                   <div className="p-6 rounded-xl border border-orange-950 bg-orange-950/5 space-y-6">
                      <div className="grid grid-cols-2 gap-8">
                         <div className="space-y-3">
                            <p className="text-[10px] text-orange-500 font-bold uppercase tracking-widest">Competitive Stance</p>
                            <div className="p-4 rounded-xl bg-orange-500/5 border border-orange-500/10 h-32 flex flex-col justify-center">
                               <div className="text-2xl font-black text-white italic tracking-widest uppercase">Leader</div>
                               <p className="text-[9px] text-slate-500 font-bold mt-1 uppercase">Vs Primary Competitive Landscape</p>
                            </div>
                         </div>
                         <div className="space-y-3">
                            <p className="text-[10px] text-orange-500 font-bold uppercase tracking-widest">Market Opportunity</p>
                            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 h-32 flex flex-col justify-center">
                               <div className="text-xl font-bold text-white italic">$4.2B <span className="text-[9px] not-italic text-slate-500 ml-1">TAM</span></div>
                               <div className="flex items-center gap-2 mt-2">
                                  <div className="h-1 flex-1 bg-slate-800 rounded-full overflow-hidden">
                                     <div className="h-full w-[12%] bg-emerald-500" />
                                  </div>
                                  <span className="text-[9px] font-bold text-emerald-500">12% Share</span>
                               </div>
                            </div>
                         </div>
                      </div>
                      <div className="bg-orange-500/5 p-4 rounded-xl border border-orange-500/10">
                         <div className="flex items-center gap-2 mb-2">
                            <TrendingUp className="w-3 h-3 text-orange-500" />
                            <span className="text-[10px] font-bold text-white uppercase tracking-widest">Launch Orchestration Guidance</span>
                         </div>
                         <p className="text-[11px] text-slate-400 font-medium italic">
                           Strategic launch window identified for Q4 2026. Prioritize geriatric cohort differentiation for maximum payer leverage.
                         </p>
                      </div>
                   </div>
                </section>
             </div>
           </Card>
        </div>

        {/* Right: Synthesis Controls & History */}
        <div className="col-span-12 lg:col-span-4 space-y-6">
           <Card className="bg-zinc-900/50 border-zinc-800">
             <CardHeader>
               <CardTitle className="text-sm flex items-center gap-2">
                 <Zap className="w-4 h-4 text-emerald-500" />
                 Synthesis Controls
               </CardTitle>
             </CardHeader>
             <CardContent className="space-y-6">
               <div className="space-y-4">
                  <div className="space-y-2">
                    <p className="text-[10px] text-zinc-600 uppercase font-bold">Dossier Depth</p>
                    <div className="flex gap-2">
                       <Button size="sm" className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white border-zinc-700 h-8 text-[10px]">Concise</Button>
                       <Button size="sm" className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500/50 h-8 text-[10px]">Comprehensive</Button>
                       <Button size="sm" className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white border-zinc-700 h-8 text-[10px]">Full Manuscript</Button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-[10px] text-zinc-600 uppercase font-bold">Target Stakeholder</p>
                    <select className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-xs text-zinc-300 focus:outline-none focus:border-emerald-500">
                      <option>Portfolio Review Board (PRB)</option>
                      <option>Investigational New Drug (IND) Team</option>
                      <option>Commercial Strategy Lead</option>
                      <option>Chief Scientific Officer</option>
                    </select>
                  </div>
               </div>

               <div className="p-4 rounded-xl bg-black border border-zinc-800 space-y-4">
                  <div className="flex items-center justify-between">
                     <span className="text-[10px] text-zinc-500 uppercase font-bold">Nexus Integrity</span>
                     <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 border-emerald-500/50 text-[10px]">Verified</Badge>
                  </div>
                  <div className="space-y-2">
                     <div className="flex items-center justify-between text-[11px]">
                        <span className="text-zinc-600">Cross-Module Alignment</span>
                        <span className="text-emerald-500">94%</span>
                     </div>
                     <Progress value={94} className="h-1 bg-zinc-950" indicatorClassName="bg-emerald-500" />
                  </div>
                  <p className="text-[10px] text-zinc-700 leading-relaxed uppercase font-bold tracking-tighter">
                    Living Knowledge Graph synchronized with 5 upstream modules.
                  </p>
               </div>

               <Button className="w-full bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 text-zinc-400 gap-2 font-bold h-10 text-xs">
                 <History className="w-3 h-3" />
                 View Version History
               </Button>
             </CardContent>
           </Card>

           <IntegrityAuditor isSyncing={isSynthesizing} />
        </div>
      </div>
    </div>
  )
}

function ShieldCheck({ className }: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  )
}
