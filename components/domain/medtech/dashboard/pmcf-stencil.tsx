"use client"

import React from 'react'
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FileText, FileBarChart, FileJson, Loader2 } from "lucide-react"
import { useMissions } from "./missions-context"
import { useState } from "react"

export function PMCFStencil() {
    const { addMission } = useMissions()
    const [isGenerating, setIsGenerating] = useState(false)

    const handleGenerate = () => {
        setIsGenerating(true)
        
        // Simulate background regulatory generation
        setTimeout(() => {
            addMission({
                label: "PMCF MDR v4.2 Draft",
                status: "completed",
                type: "PMCF Stencil"
            })
            setIsGenerating(false)
        }, 2500)
    }

    return (
        <Card className="p-8 bg-slate-900/40 border-border/40 flex flex-col gap-6 relative overflow-hidden group hover:border-amber-500/40 transition-all duration-700 shadow-2xl">
            <div className="h-12 w-12 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center border border-amber-500/20 group-hover:scale-110 group-hover:bg-amber-500/20 transition-all duration-500 text-amber-500">
                <FileText className="h-6 w-6" />
            </div>
            <div>
                <h3 className="text-sm font-black uppercase tracking-[0.2em] text-white">PMCF Auto-Stencil</h3>
                <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-2 leading-relaxed">
                    Continuous Evidence Generation for EU MDR 745/2017 & IVDR Compliance (Class III Devices).
                </p>
            </div>
            
            <div className="space-y-3 mt-4">
               <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-border/20">
                    <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Draft CER v4.2</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[8px] font-black tracking-widest">STABLE</span>
               </div>
               <Button 
                    id="generate-stencil-btn"
                    variant="ghost" 
                    onClick={handleGenerate}
                    disabled={isGenerating}
                    className="w-full h-10 rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/20 hover:bg-amber-500/20 flex items-center justify-between px-4 group/btn transition-all disabled:opacity-50"
               >
                    <span className="text-[9px] font-black uppercase tracking-widest">
                        {isGenerating ? "Processing Regulatory Mission..." : "Generate EU MDR Stencil"}
                    </span>
                    {isGenerating ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                        <FileBarChart className="h-4 w-4 group-hover/btn:scale-110 transition-transform" />
                    )}
               </Button>
            </div>

            <div className="absolute top-0 right-0 p-4 opacity-5">
                <FileJson className="h-16 w-16" />
            </div>
        </Card>
    )
}
