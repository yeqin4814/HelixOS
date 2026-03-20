"use client"

import React from "react"
import { BookOpen } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useProgram } from "@/context/program-context"
import { IntegrityAuditor } from "./integrity-auditor"
import { InsightBookHeader } from "./components/insight-book-header"
import { DossierManuscript } from "./components/dossier-manuscript"
import { SynthesisControls } from "./components/synthesis-controls"
import { useInsightBook } from "./hooks/use-insight-book"

export default function InsightBookPage() {
  const { activeProgram } = useProgram()
  const { isSynthesizing, lastGenerated, handleGenerateManuscript } = useInsightBook()

  if (!activeProgram) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 bg-black text-zinc-500 min-h-screen font-inter uppercase tracking-tighter italic">
        <div className="w-32 h-32 rounded-[2.5rem] bg-zinc-900 flex items-center justify-center mb-10 shadow-2xl relative overflow-hidden group">
          <BookOpen className="w-16 h-16 text-zinc-800 scale-150 group-hover:scale-100 transition-transform duration-700" />
          <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
        <h2 className="text-3xl font-black text-zinc-100 mb-4 tracking-tight uppercase italic leading-none">No Active Program</h2>
        <p className="text-sm max-w-sm text-center mb-10 text-zinc-600 font-black italic tracking-widest uppercase">
          The Insight Book requires an active research program to synthesize living knowledge.
        </p>
        <Button variant="outline" className="border-zinc-800 hover:bg-zinc-900 h-14 px-10 rounded-2xl text-xs font-black uppercase tracking-widest transition-all hover:-translate-y-1 active:scale-95">
          Go to Dashboard
        </Button>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col p-12 bg-zinc-950 text-zinc-100 overflow-y-auto min-h-screen font-inter">
      <InsightBookHeader 
        isSynthesizing={isSynthesizing} 
        lastGenerated={lastGenerated} 
        onGenerate={handleGenerateManuscript} 
      />

      <div className="grid grid-cols-12 gap-12">
        <div className="col-span-12 lg:col-span-8">
           <DossierManuscript 
             activeProgram={activeProgram} 
             lastGenerated={lastGenerated} 
           />
        </div>

        <div className="col-span-12 lg:col-span-4 space-y-12">
           <SynthesisControls />
           <IntegrityAuditor isSyncing={isSynthesizing} />
        </div>
      </div>
    </div>
  )
}
