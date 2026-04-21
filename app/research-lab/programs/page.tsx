"use client"

import React from "react"
import { 
  Plus, 
  Search, 
  ChevronRight, 
  History, 
  ShieldCheck, 
  Zap, 
  Activity,
  Trash2,
  FolderLock,
  ExternalLink,
  FlaskConical,
  ShieldAlert,
  ScrollText
} from "lucide-react"
import { useProgram, Program } from "@/context/program-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/atomic/card"
import { Button } from "@/components/atomic/button"
import { Input } from "@/components/atomic/input"
import { Badge } from "@/components/atomic/badge"
import { Progress } from "@/components/atomic/progress"
import { cn } from "@/lib/utils"
import Link from "next/link"

export default function ProgramsPage() {
  const { programs, activeProgramId, setActiveProgramId, addProgram, deleteProgram, activeProgram } = useProgram()

  const handleNewProgram = () => {
    addProgram({
      name: `Study-${Math.floor(Math.random() * 9000) + 1000}`,
      candidateName: "New Candidate",
      smiles: "",
      stage: "design",
    })
  }

  const getStageColor = (stage: string) => {
    switch (stage) {
      case "design": return "text-blue-500 bg-blue-500/10 border-blue-500/20"
      case "biomarkers": return "text-purple-500 bg-purple-500/10 border-purple-500/20 shadow-[0_0_10px_rgba(168,85,247,0.2)]"
      case "safety": return "text-warning bg-amber-500/10 border-amber-500/20"
      case "strategy": return "text-destructive bg-rose-500/10 border-rose-500/20"
      case "evidence": return "text-success bg-emerald-500/10 border-emerald-500/20"
      case "ready": return "text-cyan-500 bg-cyan-500/10 border-cyan-500/20 shadow-[0_0_10px_rgba(6,182,212,0.3)]"
      default: return "text-zinc-500 bg-zinc-500/10 border-zinc-500/20"
    }
  }

  const getStageIcon = (stage: string) => {
    switch (stage) {
      case "design": return <FlaskConical className="w-4 h-4" />
      case "biomarkers": return <Activity className="w-4 h-4" />
      case "safety": return <ShieldAlert className="w-4 h-4" />
      case "strategy": return <ScrollText className="w-4 h-4" />
      case "evidence": return <Activity className="w-4 h-4" />
      case "ready": return <ShieldCheck className="w-4 h-4" />
      default: return <Activity className="w-4 h-4" />
    }
  }

  return (
    <div className="flex flex-col h-full bg-[#030303] text-zinc-300 font-inter">
      {/* Header */}
      <div className="flex items-center justify-between p-8 border-b border-zinc-900 bg-zinc-950/20 backdrop-blur-md sticky top-0 z-10 font-outfit">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white mb-2 italic">
            Mission <span className="text-cyan-500 not-italic">Control</span>
          </h1>
          <p className="text-sm text-zinc-500">Orchestrating the path from lead to label.</p>
        </div>
        <div className="flex gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
            <Input 
              placeholder="Search programs..." 
              className="pl-10 w-64 bg-zinc-900/50 border-zinc-800 focus:border-cyan-500/50 transition-all text-xs"
            />
          </div>
          <Button 
            onClick={handleNewProgram}
            className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold gap-2 shadow-[0_0_15px_rgba(8,145,178,0.4)]"
          >
            <Plus className="w-4 h-4" />
            New Program
          </Button>
        </div>
      </div>

      <div className="p-8 space-y-8 overflow-y-auto">
        {/* Program Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {programs.length === 0 ? (
            <Card className="col-span-full border-dashed border-zinc-800 bg-transparent py-20 flex flex-col items-center justify-center text-zinc-600">
               <FolderLock className="w-12 h-12 mb-4 opacity-20" />
               <p className="text-sm">No active research programs found.</p>
               <Button variant="link" onClick={handleNewProgram} className="text-cyan-500 mt-2">Initialize First Study</Button>
            </Card>
          ) : programs.map((program) => (
            <Card 
              key={program.id}
              className={cn(
                "group relative border-zinc-800 bg-zinc-950/40 hover:border-zinc-700 transition-all duration-300 overflow-hidden",
                activeProgramId === program.id && "border-cyan-500/50 ring-1 ring-cyan-500/20"
              )}
            >
              <div className={cn(
                "absolute top-0 left-0 w-full h-[2px] opacity-20 group-hover:opacity-100 transition-opacity",
                program.stage === "ready" ? "bg-cyan-500" : "bg-zinc-800"
              )} />
              
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between mb-2">
                  <Badge variant="outline" className={cn("text-[10px] uppercase tracking-widest", getStageColor(program.stage))}>
                    {program.stage}
                  </Badge>
                  <div className="flex gap-2">
                    <Button 
                      variant="ghost" size="icon" className="h-6 w-6 text-zinc-600 hover:text-destructive"
                      onClick={() => deleteProgram(program.id)}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                    <Link href="/research-lab/molecule-lab">
                      <Button variant="ghost" size="icon" className="h-6 w-6 text-zinc-600 hover:text-cyan-500" onClick={() => setActiveProgramId(program.id)}>
                        <ExternalLink className="w-3 h-3" />
                      </Button>
                    </Link>
                  </div>
                </div>
                <CardTitle className="text-zinc-100 font-outfit">{program.name}</CardTitle>
                <CardDescription className="font-mono text-[11px] text-zinc-500 truncate">{program.candidateName} • {program.smiles || "No structure defined"}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Visual Progress */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-[10px] text-zinc-600 uppercase font-bold tracking-tighter">
                    <span>Program Maturity</span>
                    <span>{
                      program.stage === "ready" ? "100%" : 
                      program.stage === "evidence" ? "85%" : 
                      program.stage === "strategy" ? "70%" : 
                      program.stage === "safety" ? "55%" : 
                      program.stage === "biomarkers" ? "40%" : 
                      program.stage === "design" ? "25%" : 
                      "10%"
                    }</span>
                  </div>
                  <Progress 
                    value={
                      program.stage === "ready" ? 100 : 
                      program.stage === "evidence" ? 85 : 
                      program.stage === "strategy" ? 70 : 
                      program.stage === "safety" ? 55 : 
                      program.stage === "biomarkers" ? 40 : 
                      program.stage === "design" ? 25 : 
                      10
                    } 
                    className="h-1 bg-zinc-900" 
                    indicatorClassName={cn(
                      program.stage === "ready" ? "bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.8)]" : "bg-zinc-700"
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <div className="p-3 rounded-xl bg-zinc-900/50 border border-zinc-800/50">
                      <div className="text-[10px] text-zinc-600 uppercase mb-1">Affinity</div>
                      <div className="text-lg font-mono text-zinc-100">{program.bindingAffinity ? `${program.bindingAffinity} kcal/mol` : "---"}</div>
                   </div>
                   <div className="p-3 rounded-xl bg-zinc-900/50 border border-zinc-800/50">
                      <div className="text-[10px] text-zinc-600 uppercase mb-1">Safety Score</div>
                      <div className={cn(
                        "text-lg font-mono",
                        program.safetyScore && program.safetyScore < 50 ? "text-destructive" : "text-zinc-100"
                      )}>
                        {program.safetyScore ? program.safetyScore : "---"}
                      </div>
                   </div>
                </div>

                <div className="flex gap-2">
                  <Button 
                    onClick={() => setActiveProgramId(program.id)}
                    variant={activeProgramId === program.id ? "default" : "outline"}
                    className={cn(
                      "flex-1 font-bold text-[10px] uppercase tracking-tighter gap-2 transition-all h-9",
                      activeProgramId === program.id 
                        ? "bg-cyan-950/30 border-cyan-500 text-cyan-400 hover:bg-cyan-950/40" 
                        : "border-zinc-800 text-zinc-500 hover:text-zinc-300"
                    )}
                  >
                    {activeProgramId === program.id ? (
                      <><Zap className="w-3 h-3 fill-cyan-400" /> Active</>
                    ) : (
                      "Select"
                    )}
                  </Button>
                  
                  {activeProgramId === program.id && (
                    <Link href={
                      program.stage === "design" ? "/research-lab/molecule-lab" :
                      program.stage === "biomarkers" ? "/research-lab/biomarkers" :
                      program.stage === "safety" ? "/research-lab/oracle" :
                      program.stage === "strategy" ? "/research-lab/red-team" :
                      program.stage === "evidence" ? "/research-lab/simulator" :
                      program.stage === "ready" ? "/research-lab/insight-book" :
                      "/research-lab/molecule-lab"
                    } className="flex-1">
                      <Button className="w-full bg-cyan-600 hover:bg-cyan-500 text-white gap-2 h-9 font-bold uppercase tracking-tighter text-[10px] shadow-[0_0_10px_rgba(8,145,178,0.3)]">
                        {getStageIcon(program.stage)}
                        Enter Mission
                        <ChevronRight className="w-3 h-3" />
                      </Button>
                    </Link>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Global Statistics/Timeline */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
           <Card className="lg:col-span-3 border-zinc-900 bg-zinc-950/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-sm font-outfit text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                  <History className="w-4 h-4" /> Pipeline Velocity
                </CardTitle>
              </CardHeader>
              <CardContent className="h-64 flex items-center justify-center border-t border-zinc-900/50">
                 <div className="text-zinc-700 text-sm italic font-mono opacity-40">[ Analytics Dashboard Under Visualization ]</div>
              </CardContent>
           </Card>

           <div className="space-y-6">
              <Card className="border-cyan-500/20 bg-cyan-500/5">
                <CardHeader className="pb-2">
                  <CardTitle className="text-[10px] uppercase text-cyan-500/60 tracking-widest">Active Focus</CardTitle>
                </CardHeader>
                <CardContent>
                   <p className="text-xl font-bold text-cyan-100 font-outfit truncate">
                     {activeProgram ? activeProgram.name : "None Selected"}
                   </p>
                   <div className="flex items-center gap-2 mt-2">
                      <div className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse" />
                      <span className="text-[10px] text-zinc-500 italic">Live State Sync Active</span>
                   </div>
                </CardContent>
              </Card>

              <Card className="border-zinc-900 bg-zinc-950/20">
                <CardHeader>
                   <CardTitle className="text-xs font-semibold text-zinc-400">Project Tasks</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                   {[
                     { label: "Design Optimized Scaffold", done: true },
                     { label: "Run Cardiovascular Profile", done: !!activeProgram?.safetyScore },
                     { label: "Stress-test Evidence Fragility", done: !!activeProgram?.fragilityIndex },
                   ].map((t, i) => (
                     <div key={i} className="flex items-center gap-3 text-[11px]">
                        <div className={cn(
                          "w-4 h-4 rounded border flex items-center justify-center transition-all",
                          t.done ? "bg-cyan-500 border-cyan-500" : "border-zinc-800 bg-zinc-900"
                        )}>
                          {t.done && <ShieldCheck className="w-3 h-3 text-black" />}
                        </div>
                        <span className={cn(t.done ? "text-zinc-300" : "text-zinc-600")}>{t.label}</span>
                     </div>
                   ))}
                </CardContent>
              </Card>
           </div>
        </div>
      </div>
    </div>
  )
}
