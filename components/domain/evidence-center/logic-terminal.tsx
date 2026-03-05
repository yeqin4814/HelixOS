"use client"

import { useState, useEffect } from "react"
import {
    Code2,
    FileCode,
    CheckCircle2,
    ChevronRight,
    AlertTriangle,
    Terminal,
    Cpu,
    ShieldCheck,
    Lock,
    Play,
    Loader2
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { motion, AnimatePresence } from "framer-motion"

interface Script {
    language: string
    description: string
    code: string
}

interface Discrepancy {
    id: string
    severity: "low" | "medium" | "high"
    message: string
    suggestion: string
}

interface LogicTerminalProps {
    studyId: string
    studyName: string
    primaryScript: Script
    validationScript: Script
    discrepancies: Discrepancy[]
    onExecute: (reconciliationLog: string) => void
    onCancel: () => void
}

export function LogicTerminal({
    studyId,
    studyName,
    primaryScript,
    validationScript,
    discrepancies,
    onExecute,
    onCancel
}: LogicTerminalProps) {
    const [isPrimaryLocked, setIsPrimaryLocked] = useState(false)
    const [isValidationLocked, setIsValidationLocked] = useState(false)
    const [isExecuting, setIsExecuting] = useState(false)
    const [activeDiscrepancy, setActiveDiscrepancy] = useState<string | null>(null)

    const canExecute = isPrimaryLocked && isValidationLocked && discrepancies.length === 0

    const handleExecute = async () => {
        setIsExecuting(true)
        // Simulated execution latency
        await new Promise(resolve => setTimeout(resolve, 2400))
        setIsExecuting(false)
        onExecute(`Reconciliation complete for STUDY-${studyId}. User-certified cross-language consistency.`)
    }

    return (
        <div className="flex flex-col h-full bg-background text-foreground font-sans selection:bg-primary/30">
            {/* Header: Mission Identification */}
            <div className="h-16 border-b border-border flex items-center justify-between px-6 bg-card/80 backdrop-blur-xl sticky top-0 z-50">
                <div className="flex items-center gap-4">
                    <div className="h-9 w-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shadow-inner">
                        <Terminal className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                        <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary/80 italic">Logic Reconciliation Engine</h2>
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-black text-foreground uppercase tracking-tight">{studyName}</span>
                            <span className="text-[10px] font-mono text-muted-foreground/60 bg-muted px-1.5 py-0.5 rounded border border-border/50">ID: {studyId}</span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 px-3 py-1 bg-muted/50 border border-border/50 rounded-full">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Agent Analyst Online</span>
                    </div>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onCancel}
                        className="text-muted-foreground hover:text-white hover:bg-white/5 text-[10px] font-black uppercase tracking-widest"
                    >
                        Abort Design
                    </Button>
                </div>
            </div>

            <div className="flex-1 overflow-hidden flex">
                {/* Left Side: Discrepancies & Agent Feedback */}
                <div className="w-80 border-r border-border bg-card/40 flex flex-col p-6 space-y-8 backdrop-blur-sm">
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="text-[10px] font-black uppercase tracking-widest text-primary">Agent Insight Buffer</h3>
                            <span className="text-[10px] font-mono text-muted-foreground bg-muted px-1.5 py-0.5 rounded-md border border-border/50">{discrepancies.length} Issues Found</span>
                        </div>

                        {discrepancies.length > 0 ? (
                            <div className="space-y-3">
                                {discrepancies.map((d) => (
                                    <motion.div
                                        key={d.id}
                                        onClick={() => setActiveDiscrepancy(d.id)}
                                        className={cn(
                                            "p-4 rounded-xl border transition-all cursor-pointer group relative overflow-hidden",
                                            activeDiscrepancy === d.id
                                                ? "bg-amber-500/10 border-amber-500/30"
                                                : "bg-[#0f172a] border-border hover:border-border/80"
                                        )}
                                    >
                                        <div className="flex items-center gap-2 mb-2">
                                            <AlertTriangle className={cn("h-3.5 w-3.5", d.severity === "high" ? "text-red-500" : "text-amber-500")} />
                                            <span className={cn("text-[9px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded shadow-sm",
                                                d.severity === "high" ? "bg-red-500/10 text-red-500 border border-red-500/20" : "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                                            )}>
                                                {d.severity} Severity
                                            </span>
                                        </div>
                                        <p className="text-[11px] font-bold text-foreground/70 leading-relaxed group-hover:text-foreground transition-colors">{d.message}</p>
                                        {activeDiscrepancy === d.id && (
                                            <motion.div
                                                initial={{ opacity: 0, scale: 0.95 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                className="mt-3 pt-3 border-t border-border/50"
                                            >
                                                <div className="flex items-center gap-2 mb-2">
                                                    <Cpu className="h-3 w-3 text-amber-500/60" />
                                                    <p className="text-[9px] font-black uppercase tracking-widest text-amber-500/60">Remediation Script</p>
                                                </div>
                                                <p className="text-[10px] text-muted-foreground italic leading-relaxed mb-4 bg-muted/30 p-2 rounded-lg border border-border/50">{d.suggestion}</p>
                                                <Button
                                                    size="sm"
                                                    onClick={(e) => {
                                                        e.stopPropagation()
                                                        alert("Agent is auto-tuning the logic gates to include: " + d.suggestion)
                                                    }}
                                                    className="w-full bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 border border-amber-500/20 font-black text-[9px] uppercase tracking-widest h-8 shadow-sm"
                                                >
                                                    Inject Remediation Logic
                                                </Button>
                                            </motion.div>
                                        )}
                                    </motion.div>
                                ))}
                            </div>
                        ) : (
                            <div className="p-6 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 text-center space-y-3">
                                <ShieldCheck className="h-8 w-8 text-emerald-500/50 mx-auto" />
                                <p className="text-[10px] font-black uppercase text-emerald-500 tracking-widest leading-relaxed">Cross-Language Logic Synthesized Successfully</p>
                            </div>
                        )}
                    </div>

                    <div className="mt-auto space-y-4">
                        <div className="p-4 rounded-xl bg-muted/50 border border-border space-y-3">
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Governance Status</h4>
                            <div className="flex items-center justify-between">
                                <span className="text-[10px] font-bold">Immutable Audit</span>
                                <span className="text-[10px] font-mono text-emerald-500">Live</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-[10px] font-bold">Lock Protocol</span>
                                <span className={cn("text-[10px] font-mono", (isPrimaryLocked && isValidationLocked) ? "text-emerald-500" : "text-amber-500/50")}>
                                    {(isPrimaryLocked && isValidationLocked) ? "Engaged" : "Pending"}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Side: Code View */}
                <div className="flex-1 bg-background overflow-hidden flex flex-col p-6 gap-6">
                    <div className="flex-1 grid grid-cols-2 gap-6 min-h-0">
                        {/* Primary Pane: R */}
                        <div className="flex flex-col group min-h-0">
                            <div className={cn(
                                "flex items-center justify-between px-4 py-2 border rounded-t-xl transition-all",
                                isPrimaryLocked ? "bg-emerald-500/10 border-emerald-500/30" : "bg-blue-500/5 border-border"
                            )}>
                                <div className="flex items-center gap-3">
                                    <FileCode className={cn("h-4 w-4", isPrimaryLocked ? "text-emerald-400" : "text-primary")} />
                                    <div>
                                        <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Primary Domain Script</span>
                                        <p className="text-xs font-black text-foreground tracking-tight">{primaryScript.language}</p>
                                    </div>
                                </div>
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => setIsPrimaryLocked(!isPrimaryLocked)}
                                    className={cn(
                                        "h-7 px-3 text-[9px] font-black uppercase tracking-[0.2em] rounded-lg",
                                        isPrimaryLocked ? "bg-emerald-500/20 text-emerald-400" : "bg-card/5 text-muted-foreground hover:text-white"
                                    )}
                                >
                                    {isPrimaryLocked ? "Locked" : "Lock Logic"}
                                </Button>
                            </div>
                            <div className={cn(
                                "flex-1 rounded-b-xl bg-zinc-950 border-x border-b border-border font-mono text-xs overflow-auto relative shadow-2xl",
                                isPrimaryLocked && "opacity-60 select-none grayscale-[0.8]"
                            )}>
                                <div className="p-6 leading-relaxed selection:bg-primary/40">
                                    <p className="text-primary/60 mb-6 italic text-[11px] border-b border-primary/10 pb-4">
                                        # {primaryScript.description}
                                    </p>
                                    <pre className="text-zinc-100/90 whitespace-pre-wrap">
                                        {primaryScript.code}
                                    </pre>
                                </div>
                                {isPrimaryLocked && (
                                    <div className="absolute inset-0 flex items-center justify-center bg-muted/10 backdrop-blur-[1px]">
                                        <Lock className="h-12 w-12 text-emerald-500/20 scale-150 rotate-[-15deg]" />
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Validation Pane: Python */}
                        <div className="flex flex-col group min-h-0">
                            <div className={cn(
                                "flex items-center justify-between px-4 py-2 border rounded-t-xl transition-all",
                                isValidationLocked ? "bg-emerald-500/10 border-emerald-500/30" : "bg-indigo-500/5 border-border"
                            )}>
                                <div className="flex items-center gap-3">
                                    <Code2 className={cn("h-4 w-4", isValidationLocked ? "text-emerald-400" : "text-primary")} />
                                    <div>
                                        <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Cross-Validation Layer</span>
                                        <p className="text-xs font-black text-foreground tracking-tight">{validationScript.language}</p>
                                    </div>
                                </div>
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => setIsValidationLocked(!isValidationLocked)}
                                    className={cn(
                                        "h-7 px-3 text-[9px] font-black uppercase tracking-[0.2em] rounded-lg",
                                        isValidationLocked ? "bg-emerald-500/20 text-emerald-400" : "bg-card/5 text-muted-foreground hover:text-white"
                                    )}
                                >
                                    {isValidationLocked ? "Locked" : "Lock Logic"}
                                </Button>
                            </div>
                            <div className={cn(
                                "flex-1 rounded-b-xl bg-zinc-950 border-x border-b border-border font-mono text-xs overflow-auto relative shadow-2xl",
                                isValidationLocked && "opacity-60 select-none grayscale-[0.8]"
                            )}>
                                <div className="p-6 leading-relaxed selection:bg-primary/40">
                                    <p className="text-primary/60 mb-6 italic text-[11px] border-b border-primary/10 pb-4">
                                        # {validationScript.description}
                                    </p>
                                    <pre className="text-zinc-100/90 whitespace-pre-wrap">
                                        {validationScript.code}
                                    </pre>
                                </div>
                                {isValidationLocked && (
                                    <div className="absolute inset-0 flex items-center justify-center bg-muted/10 backdrop-blur-[1px]">
                                        <Lock className="h-12 w-12 text-emerald-500/20 scale-150 rotate-[15deg]" />
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Bottom Action Bar */}
                    <div className="h-24 px-8 border border-border bg-card/60 backdrop-blur-md rounded-2xl flex items-center justify-between shadow-2xl relative overflow-hidden group/bar">
                        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-primary/5 opacity-0 group-hover/bar:opacity-100 transition-opacity" />
                        <div className="flex items-center gap-8">
                            <div className="space-y-1">
                                <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Security Checkpoint</span>
                                <div className="flex gap-4">
                                    <div className="flex items-center gap-2">
                                        <div className={cn("w-2 h-2 rounded-full", isPrimaryLocked ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-muted-foreground")} />
                                        <span className="text-[10px] font-bold tracking-tight">R-Primary</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className={cn("w-2 h-2 rounded-full", isValidationLocked ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-muted-foreground")} />
                                        <span className="text-[10px] font-bold tracking-tight">Py-Validation</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className={cn("w-2 h-2 rounded-full", discrepancies.length === 0 ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-red-500/50")} />
                                        <span className="text-[10px] font-bold tracking-tight">Discrepancy Null</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <Button
                            onClick={handleExecute}
                            disabled={!canExecute || isExecuting}
                            className={cn(
                                "h-14 px-10 rounded-xl font-black text-xs uppercase tracking-[0.2em] transition-all shadow-xl relative z-10",
                                canExecute
                                    ? "bg-primary hover:bg-primary/90 text-primary-foreground shadow-primary/20 hover:scale-[1.02] hover:shadow-primary/30"
                                    : "bg-muted text-muted-foreground grayscale cursor-not-allowed border border-border"
                            )}
                        >
                            {isExecuting ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin mr-3" />
                                    Initializing Engine...
                                </>
                            ) : (
                                <>
                                    <Play className="h-4 w-4 mr-3" />
                                    Launch Statistical Engine
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    )
}
