"use client"

import React from "react"
import { BookOpen, Activity, ScrollText, Printer, Share2 } from "lucide-react"
import { Button } from "@/components/atomic/button"

interface InsightBookHeaderProps {
    isSynthesizing: boolean
    lastGenerated: number | null
    onGenerate: () => void
}

export function InsightBookHeader({ isSynthesizing, lastGenerated, onGenerate }: InsightBookHeaderProps) {
    return (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 text-left">
            <div className="space-y-1">
                <div className="flex items-center gap-2 text-primary font-mono text-xs tracking-wider uppercase mb-1">
                    <BookOpen className="w-4 h-4" />
                    <span>Living Knowledge Platform</span>
                </div>
                <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent uppercase">
                    Scientific Rationale
                </h1>
                <p className="text-muted-foreground max-w-2xl text-sm font-medium">
                    Autonomous synthesis of cross-module insights into a unified, evidence-based research dossier.
                </p>
            </div>
            <div className="flex items-center gap-3">
                <Button 
                    onClick={onGenerate} 
                    disabled={isSynthesizing}
                    className="bg-primary hover:bg-primary/90 text-primary-foreground gap-3 font-bold px-8 h-12 rounded-xl shadow-lg transition-all hover:-translate-y-0.5 active:scale-95"
                >
                    {isSynthesizing ? (
                        <Activity className="w-5 h-5 animate-spin" />
                    ) : (
                        <ScrollText className="w-5 h-5" />
                    )}
                    <span className="uppercase tracking-widest text-[10px]">{lastGenerated ? "Update Dossier" : "Synthesize Dossier"}</span>
                </Button>
                <div className="flex gap-2">
                    <Button variant="outline" size="icon" className="w-12 h-12 rounded-xl border-border hover:bg-accent transition-colors">
                        <Printer className="w-4 h-4 text-muted-foreground" />
                    </Button>
                    <Button variant="outline" size="icon" className="w-12 h-12 rounded-xl border-border hover:bg-accent transition-colors">
                        <Share2 className="w-4 h-4 text-muted-foreground" />
                    </Button>
                </div>
            </div>
        </div>
    )
}
