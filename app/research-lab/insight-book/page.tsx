"use client"

import React from "react"
import { BookOpen } from "lucide-react"
import { Button } from "@/components/atomic/button"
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
      <div className="flex-1 flex flex-col items-center justify-center p-8 min-h-screen bg-background/50 backdrop-blur-sm">
        <div className="w-32 h-32 rounded-[2.5rem] bg-card border border-border flex items-center justify-center mb-10 shadow-premium relative overflow-hidden group">
          <BookOpen className="w-16 h-16 text-muted-foreground scale-110 group-hover:scale-100 transition-transform duration-700" />
          <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
        <h2 className="text-3xl font-bold text-foreground mb-4 tracking-tight leading-none">No Active Program</h2>
        <p className="text-sm max-w-sm text-center mb-10 text-muted-foreground leading-relaxed">
          The Insight Book requires an active research program to synthesize living knowledge. Start a program in the Research Lab to begin.
        </p>
        <Button variant="outline" className="h-12 px-8 rounded-xl text-xs font-semibold uppercase tracking-widest transition-all hover:shadow-lg active:scale-95">
          Go to Lab Dashboard
        </Button>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col p-8 lg:p-12 bg-background/50 backdrop-blur-md overflow-y-auto min-h-screen">
      <InsightBookHeader 
        isSynthesizing={isSynthesizing} 
        lastGenerated={lastGenerated} 
        onGenerate={handleGenerateManuscript} 
      />

      <div className="grid grid-cols-12 gap-8 lg:gap-12 mt-8">
        <div className="col-span-12 lg:col-span-8">
           <DossierManuscript 
             activeProgram={activeProgram} 
             lastGenerated={lastGenerated} 
           />
        </div>

        <div className="col-span-12 lg:col-span-4 space-y-8 lg:space-y-12">
           <SynthesisControls />
           <IntegrityAuditor isSyncing={isSynthesizing} />
        </div>
      </div>
    </div>
  )
}
