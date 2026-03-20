"use client"

import React from "react"
import { BookOpen, Activity, ScrollText, Printer, Share2 } from "lucide-react"
import { Button } from "@/components/ui/button"

interface InsightBookHeaderProps {
    isSynthesizing: boolean
    lastGenerated: number | null
    onGenerate: () => void
}

export function InsightBookHeader({ isSynthesizing, lastGenerated, onGenerate }: InsightBookHeaderProps) {
    return (
        <div className="flex items-center justify-between mb-10 text-left">
            <div className="space-y-1">
                <div className="flex items-center gap-2 text-emerald-500 font-mono text-sm tracking-tighter uppercase mb-1">
                    <BookOpen className="w-4 h-4" />
                    <span>Living Knowledge Platform (The Insight Book)</span>
                </div>
                <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-white to-zinc-600 bg-clip-text text-transparent italic uppercase tracking-tighter">
                    Scientific Rationale
                </h1>
                <p className="text-zinc-500 max-w-2xl italic">
                    Autonomous synthesis of cross-module insights into a unified, evidence-based research dossier.
                </p>
            </div>
            <div className="flex gap-3">
                <Button 
                    onClick={onGenerate} 
                    disabled={isSynthesizing}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white gap-3 font-black px-8 h-14 rounded-2xl shadow-[0_10px_30px_rgba(16,185,129,0.3)] transition-all hover:-translate-y-1 active:scale-95"
                >
                    {isSynthesizing ? (
                        <Activity className="w-5 h-5 animate-spin" />
                    ) : (
                        <ScrollText className="w-5 h-5 transition-transform group-hover:rotate-12" />
                    )}
                    <span className="uppercase tracking-widest text-xs">{lastGenerated ? "Update Dossier" : "Synthesize Dossier"}</span>
                </Button>
                <Button variant="outline" size="icon" className="w-14 h-14 rounded-2xl border-zinc-800 hover:bg-zinc-900 transition-colors">
                    <Printer className="w-5 h-5 text-zinc-500 hover:text-white" />
                </Button>
                <Button variant="outline" size="icon" className="w-14 h-14 rounded-2xl border-zinc-800 hover:bg-zinc-900 transition-colors">
                    <Share2 className="w-5 h-5 text-zinc-500 hover:text-white" />
                </Button>
            </div>
        </div>
    )
}
