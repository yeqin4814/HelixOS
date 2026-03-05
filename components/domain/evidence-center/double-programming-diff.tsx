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
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-foreground">Double Programming Reconciliation</h2>
                    <p className="text-muted-foreground/80 text-sm">Compare the primary R analysis against the independent Python validation.</p>
                </div>
                <div className="flex items-center gap-3">
                    <span className="px-3 py-1 bg-amber-500/10 text-amber-500 border border-amber-500/20 text-[10px] font-bold uppercase tracking-widest rounded-full flex items-center gap-1.5 shadow-sm">
                        <AlertTriangle className="h-3 w-3" />
                        Pending Reconciliation
                    </span>
                    <Button onClick={onReconcile} className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2 font-bold shadow-lg shadow-primary/10">
                        Reconcile & Lock Design
                        <CheckCircle2 className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Primary Script (R) */}
                <div className="space-y-4">
                    <div className="flex items-center gap-3 px-4 py-2 bg-primary/5 border border-primary/10 rounded-t-2xl">
                        <FileCode className="h-4 w-4 text-primary" />
                        <span className="text-xs font-bold text-foreground uppercase tracking-tight">Primary Domain logic: {primaryScript.language}</span>
                    </div>
                    <div className="p-6 rounded-b-2xl bg-zinc-950 font-mono text-xs border-x border-b border-border shadow-xl overflow-x-auto min-h-[300px] leading-relaxed">
                        <div className="text-primary/60 mb-4 italic text-[10px] border-b border-primary/10 pb-2">
                            # {primaryScript.description}
                        </div>
                        <pre className="text-zinc-100/90 whitespace-pre-wrap">
                            {primaryScript.code}
                        </pre>
                    </div>
                </div>

                {/* Validation Script (Python) */}
                <div className="space-y-4">
                    <div className="flex items-center gap-3 px-4 py-2 bg-primary/5 border border-primary/10 rounded-t-2xl">
                        <Code2 className="h-4 w-4 text-primary" />
                        <span className="text-xs font-bold text-foreground uppercase tracking-tight">Validation Logic: {validationScript.language}</span>
                    </div>
                    <div className="p-6 rounded-b-2xl bg-zinc-950 font-mono text-xs border-x border-b border-border shadow-xl overflow-x-auto min-h-[300px] leading-relaxed">
                        <div className="text-primary/60 mb-4 italic text-[10px] border-b border-primary/10 pb-2">
                            # {validationScript.description}
                        </div>
                        <pre className="text-zinc-100/90 whitespace-pre-wrap">
                            {validationScript.code}
                        </pre>
                    </div>
                </div>
            </div>

            {/* Rationale Logic */}
            <div className="p-6 rounded-2xl bg-card border border-border flex items-start gap-5 shadow-sm">
                <div className="h-11 w-11 shrink-0 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-inner">
                    <CheckCircle2 className="h-6 w-6" />
                </div>
                <div className="space-y-1">
                    <h4 className="text-sm font-black uppercase tracking-widest text-foreground">Double Programming Rationale</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed italic border-l-2 border-primary/30 pl-4 py-1">
                        "{rationale}"
                    </p>
                </div>
            </div>
        </div>
    )
}
