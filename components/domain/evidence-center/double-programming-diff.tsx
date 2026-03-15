"use client"

import { Code2, FileCode, CheckCircle2, ChevronRight, AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface Script {
    language: string
    description: string
    code: string
}

interface DoubleProgrammingDiffProps {
    methodName: string
    primaryScript: Script
    validationScript: Script
    rationale: string
    onReconcile: () => void
}

export function DoubleProgrammingDiff({
    methodName,
    primaryScript,
    validationScript,
    rationale,
    onReconcile
}: DoubleProgrammingDiffProps) {
    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-12">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-1">
                    <h2 className="text-xl md:text-2xl font-bold text-foreground tracking-tight">
                        Double Programming <span className="text-muted-foreground/40 font-medium">Reconciliation</span>
                    </h2>
                    <p className="text-muted-foreground/80 text-xs border-l-2 border-primary/20 pl-4 py-1 max-w-xl">
                        Compare the primary R analysis against the independent Python validation to ensure total logic parity and protocol adherence.
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="px-3 py-1 bg-amber-500/10 text-amber-600 border border-amber-500/20 text-[10px] font-bold uppercase tracking-wider rounded-lg flex items-center gap-2 shadow-sm">
                        <AlertTriangle className="h-3 w-3" />
                        Awaiting Reconciliation
                    </div>
                    <Button 
                        onClick={onReconcile} 
                        className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2 font-bold text-[10px] uppercase tracking-wider px-6 rounded-lg h-10 shadow-sm transition-all active:scale-95"
                    >
                        Lock & Reconcile
                        <CheckCircle2 className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Primary Script (R) */}
                <div className="space-y-0 group">
                    <div className="flex items-center gap-2 px-6 py-3 bg-card/60 backdrop-blur-xl border-t border-x border-black/5 rounded-t-xl relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary/40 to-transparent" />
                        <FileCode className="h-4 w-4 text-primary" />
                        <span className="text-[10px] font-bold text-foreground uppercase tracking-wider">Primary Logic: <span className="text-primary font-mono">{primaryScript.language}</span></span>
                    </div>
                    <div className="p-6 rounded-b-xl bg-zinc-950 font-mono text-[13px] border-x border-b border-black/10 shadow-sm overflow-x-auto min-h-[300px] leading-relaxed relative">
                        <div className="text-primary/40 mb-4 text-[11px] border-b border-white/5 pb-3 font-medium uppercase tracking-wider">
                            # {primaryScript.description}
                        </div>
                        <pre className="text-zinc-100/90 whitespace-pre-wrap selection:bg-primary/30">
                            {primaryScript.code}
                        </pre>
                        <div className="absolute top-3 right-6 text-[8px] font-bold text-white/10 uppercase tracking-widest">Master Library v4.2</div>
                    </div>
                </div>

                {/* Validation Script (Python) */}
                <div className="space-y-0 group">
                    <div className="flex items-center gap-2 px-6 py-3 bg-card/60 backdrop-blur-xl border-t border-x border-black/5 rounded-t-xl relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500/40 to-transparent" />
                        <Code2 className="h-4 w-4 text-emerald-500" />
                        <span className="text-[10px] font-bold text-foreground uppercase tracking-wider">Validation: <span className="text-emerald-500 font-mono">{validationScript.language}</span></span>
                    </div>
                    <div className="p-6 rounded-b-xl bg-zinc-950 font-mono text-[13px] border-x border-b border-black/10 shadow-sm overflow-x-auto min-h-[300px] leading-relaxed relative">
                        <div className="text-emerald-500/40 mb-4 text-[11px] border-b border-white/5 pb-3 font-medium uppercase tracking-wider">
                            # {validationScript.description}
                        </div>
                        <pre className="text-zinc-100/90 whitespace-pre-wrap selection:bg-emerald-500/30">
                            {validationScript.code}
                        </pre>
                        <div className="absolute top-3 right-6 text-[8px] font-bold text-white/10 uppercase tracking-widest">Audit Engine v1.0</div>
                    </div>
                </div>
            </div>

            {/* Rationale Logic */}
            <div className="p-6 rounded-xl bg-card border border-border flex items-start gap-6 shadow-sm group transition-all">
                <div className="h-12 w-12 shrink-0 rounded-lg bg-primary/5 border border-primary/10 flex items-center justify-center text-primary">
                    <CheckCircle2 className="h-6 w-6" />
                </div>
                <div className="space-y-2">
                    <h4 className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/60">Double Programming Rationale</h4>
                    <p className="text-base text-foreground font-medium tracking-tight leading-relaxed border-l-2 border-primary/20 pl-4 py-1">
                        "{rationale}"
                    </p>
                </div>
            </div>
        </div>
    )
}
