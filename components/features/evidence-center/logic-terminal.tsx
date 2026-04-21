"use client"

import { useState, useEffect } from "react"
import {
    Terminal,
    Code2,
    FileCode,
    CheckCircle2,
    AlertTriangle,
    Cpu,
    ShieldCheck,
    Lock,
    Play,
    Loader2
} from "lucide-react"
import { Button } from "@/components/atomic/button"
import { Badge } from "@/components/atomic/badge"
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
        await new Promise(resolve => setTimeout(resolve, 2400))
        setIsExecuting(false)
        onExecute(`Reconciliation complete for STUDY-${studyId}. User-certified cross-language consistency.`)
    }

    return (
        <div className="flex flex-col h-full w-full bg-slate-950 text-foreground font-sans selection:bg-primary/30 overflow-hidden">
            {/* 1. Header: Logic Hub */}
            <div className="flex-none h-20 border-b border-white/5 flex items-center justify-between px-8 bg-slate-900/40 backdrop-blur-3xl z-[30] shadow-premium">
                <div className="flex items-center gap-5">
                    <div className="h-12 w-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center shadow-lg relative group transition-all hover:bg-primary/20">
                        <Terminal className="h-6 w-6 text-primary group-hover:scale-110 transition-transform" />
                        <div className="absolute -top-1 -right-1 h-3 w-3 bg-success rounded-full border-2 border-slate-950 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                    </div>
                    <div>
                        <div className="flex items-center gap-3 mb-0.5">
                            <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary/80">Logic Reconciliation Engine</h2>
                            <div className="h-3 w-[1px] bg-border" />
                            <span className="text-[10px] font-bold text-muted-foreground/60 uppercase">V2.4.0-STABLE</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className="text-xl font-black text-white tracking-tight">{studyName}</span>
                            <Badge variant="outline" className="text-[9px] font-black bg-white/[0.03] border-white/10 text-white/40 px-3 py-0.5 rounded-full tracking-widest uppercase">ID: {studyId}</Badge>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="hidden md:flex items-center gap-2.5 px-4 py-2 bg-success/5 border border-success/20 rounded-xl shadow-inner">
                        <div className="relative">
                            <div className="w-2 h-2 rounded-full bg-success" />
                            <div className="absolute inset-0 w-2 h-2 rounded-full bg-success animate-ping opacity-60" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-success/80">Stream Integrity: Verified</span>
                    </div>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onCancel}
                        className="text-muted-foreground hover:text-red-500 hover:bg-red-500/10 text-[10px] font-black uppercase tracking-widest h-10 px-5 rounded-xl transition-all border border-transparent hover:border-red-500/20"
                    >
                        Terminal Abort
                    </Button>
                </div>
            </div>

            {/* 2. Main Scrollable Workspace */}
            <div className="flex-1 overflow-hidden flex">
                {/* Left Side: Insight Sidebar */}
                <div className="w-72 flex-none border-r border-border bg-muted/20 flex flex-col p-6 space-y-6 overflow-y-auto custom-scrollbar">
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Insight Buffer</h3>
                            <Badge className="bg-primary/10 text-primary border-primary/20 text-[9px] font-bold uppercase tracking-wider">{discrepancies.length} Issues</Badge>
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
                                                ? "bg-amber-50 border-amber-200 shadow-sm"
                                                : "bg-card border-border hover:border-muted-foreground/20"
                                        )}
                                    >
                                        <div className="flex items-center gap-2 mb-2">
                                            <AlertTriangle className={cn("h-3.5 w-3.5", d.severity === "high" ? "text-red-500" : "text-warning")} />
                                            <span className={cn("text-[8px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border",
                                                d.severity === "high" ? "bg-red-50 text-red-600 border-red-100" : "bg-amber-50 text-amber-600 border-amber-100"
                                            )}>
                                                {d.severity} Priority
                                            </span>
                                        </div>
                                        <p className="text-xs font-medium text-foreground leading-relaxed group-hover:text-primary transition-colors">{d.message}</p>

                                        <AnimatePresence>
                                            {activeDiscrepancy === d.id && (
                                                <motion.div
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: "auto", opacity: 1 }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    className="overflow-hidden"
                                                >
                                                    <div className="mt-3 pt-3 border-t border-border space-y-3">
                                                        <div className="p-2.5 bg-muted/50 rounded-lg border border-border font-mono text-[10px] text-amber-700 leading-relaxed">
                                                            <div className="text-[8px] uppercase tracking-wider text-muted-foreground/60 mb-1 font-sans font-bold">Proposed Patch</div>
                                                            {d.suggestion}
                                                        </div>
                                                        <Button
                                                            size="sm"
                                                            onClick={(e) => {
                                                                e.stopPropagation()
                                                                alert("Tuning logic gates: " + d.suggestion)
                                                            }}
                                                            className="w-full bg-warning text-white hover:bg-amber-600 font-bold text-[9px] uppercase tracking-wider h-8 rounded-lg shadow-sm"
                                                        >
                                                            Inject Remediation
                                                        </Button>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </motion.div>
                                ))}
                            </div>
                        ) : (
                            <div className="p-6 rounded-xl bg-emerald-50 border border-emerald-100 text-center space-y-4 shadow-sm">
                                <div className="h-12 w-12 bg-emerald-100 rounded-xl mx-auto flex items-center justify-center border border-emerald-200">
                                    <ShieldCheck className="h-6 w-6 text-emerald-600" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold uppercase text-emerald-600 tracking-wider mb-1">Integrity Verified</p>
                                    <p className="text-[11px] text-muted-foreground font-medium leading-relaxed">Domain logic is perfectly synchronized.</p>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="mt-auto pt-6 border-t border-border space-y-4">
                        <div className="p-4 rounded-xl bg-card border border-border space-y-3 shadow-sm">
                            <h4 className="text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">Protocol Engine</h4>
                            <div className="space-y-2">
                                <GovernanceLink label="Primary Hash" value="0x8f2...ae4" status="locked" />
                                <GovernanceLink label="Validation Layer" value="0xc12...99d" status="pending" />
                                <GovernanceLink label="Audit Log" value="Streaming" status="active" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Side: Code Forge */}
                <div className="flex-1 bg-background overflow-hidden flex flex-col">
                    <div className="flex-1 grid grid-cols-1 xl:grid-cols-2 gap-px bg-border overflow-hidden">
                        {/* Primary Pane: R (Study Logic) */}
                        <div className="flex flex-col bg-slate-950 group min-h-0 relative">
                            <div className={cn(
                                "flex items-center justify-between px-8 py-4 border-b border-white/5 transition-all sticky top-0 bg-slate-950/80 backdrop-blur-md z-10",
                                isPrimaryLocked && "bg-success/[0.02]"
                            )}>
                                <div className="flex items-center gap-4">
                                    <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center transition-all shadow-lg border", isPrimaryLocked ? "bg-success/10 border-success/20 text-success" : "bg-primary/10 border-primary/20 text-primary")}>
                                        <FileCode className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 leading-none mb-1.5">Module Runtime</p>
                                        <span className="text-xs font-black text-white uppercase tracking-wider leading-none">{primaryScript.language} Spec</span>
                                    </div>
                                </div>
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => setIsPrimaryLocked(!isPrimaryLocked)}
                                    className={cn(
                                        "h-9 px-5 text-[9px] font-black uppercase tracking-widest rounded-xl transition-all border",
                                        isPrimaryLocked
                                            ? "bg-success/10 border-success/30 text-success shadow-lg shadow-emerald-500/10"
                                            : "bg-white/5 border-white/10 text-white/60 hover:text-white hover:border-white/20"
                                    )}
                                >
                                    {isPrimaryLocked ? <div className="flex items-center gap-2"><Lock className="h-3 w-3" /> Gate Locked</div> : "Lock Protocol"}
                                </Button>
                            </div>
                            <div className={cn(
                                "flex-1 font-mono text-xs overflow-auto relative custom-scrollbar p-6 lg:p-10",
                                isPrimaryLocked && "opacity-40 select-none grayscale-[0.8]"
                            )}>
                                <div className="max-w-3xl leading-relaxed">
                                    <p className="text-primary/40 mb-8 text-[11px] font-sans font-bold border-l-2 border-primary/20 pl-4 py-1">
                                        // {primaryScript.description}
                                    </p>
                                    <pre className="text-slate-300 whitespace-pre-wrap leading-[1.8]">
                                        {primaryScript.code}
                                    </pre>
                                </div>
                                {isPrimaryLocked && (
                                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                        <div className="p-8 rounded-full bg-success/5 border border-success/20 backdrop-blur-sm animate-in zoom-in duration-500">
                                            <ShieldCheck className="h-32 w-32 text-success/10" />
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Validation Pane: Python */}
                        <div className="flex flex-col bg-[#0A0B10] group min-h-0 relative border-l border-white/5">
                            <div className={cn(
                                "flex items-center justify-between px-8 py-4 border-b border-white/5 transition-all sticky top-0 bg-[#0A0B10]/80 backdrop-blur-md z-10",
                                isValidationLocked && "bg-success/[0.02]"
                            )}>
                                <div className="flex items-center gap-4">
                                    <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center transition-all shadow-lg border", isValidationLocked ? "bg-success/10 border-success/20 text-success" : "bg-indigo-500/10 border-indigo-500/20 text-indigo-400")}>
                                        <Code2 className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 leading-none mb-1.5">Cross-Validation</p>
                                        <span className="text-xs font-black text-white uppercase tracking-wider leading-none">{validationScript.language} Analytics</span>
                                    </div>
                                </div>
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => setIsValidationLocked(!isValidationLocked)}
                                    className={cn(
                                        "h-9 px-5 text-[9px] font-black uppercase tracking-widest rounded-xl transition-all border",
                                        isValidationLocked
                                            ? "bg-success/10 border-success/30 text-success shadow-lg shadow-emerald-500/10"
                                            : "bg-white/5 border-white/10 text-white/60 hover:text-white hover:border-white/20"
                                    )}
                                >
                                    {isValidationLocked ? <div className="flex items-center gap-2"><Lock className="h-3 w-3" /> Gate Locked</div> : "Lock Protocol"}
                                </Button>
                            </div>
                            <div className={cn(
                                "flex-1 font-mono text-xs overflow-auto relative custom-scrollbar p-6 lg:p-10",
                                isValidationLocked && "opacity-40 select-none grayscale-[0.8]"
                            )}>
                                <div className="max-w-3xl leading-relaxed">
                                    <p className="text-secondary/40 mb-8 text-[11px] font-sans font-bold border-l-2 border-secondary/20 pl-4 py-1">
                                        # {validationScript.description}
                                    </p>
                                    <pre className="text-slate-300 whitespace-pre-wrap leading-[1.8]">
                                        {validationScript.code}
                                    </pre>
                                </div>
                                {isValidationLocked && (
                                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                        <div className="p-8 rounded-full bg-success/5 border border-success/20 backdrop-blur-sm animate-in zoom-in duration-500">
                                            <ShieldCheck className="h-32 w-32 text-success/10" />
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* 3. Footer: Synthesis Controls */}
            <div className="flex-none h-32 px-12 border-t border-white/5 bg-slate-900/60 backdrop-blur-3xl z-[30] flex items-center justify-between shadow-2xl">
                <div className="flex items-center gap-12">
                    <div className="space-y-3">
                        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground/40">Governance Checksum</span>
                        <div className="flex gap-8">
                            <SecurityIndicator active={isPrimaryLocked} label="Module Integrity" />
                            <SecurityIndicator active={isValidationLocked} label="Cross-Check Integrity" />
                            <SecurityIndicator active={discrepancies.length === 0} label="Zero Variance" color="emerald" />
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-10">
                    <div className="text-right hidden xl:block">
                        <p className="text-[10px] font-black text-white uppercase tracking-[0.2em] mb-2 leading-none">Authorization Required</p>
                        <p className="text-[10px] text-muted-foreground/60 font-bold max-w-[280px] leading-relaxed uppercase tracking-tighter">By triggering synthesis, you certify logic consistency across blackwell runtimes.</p>
                    </div>
                    <Button
                        onClick={handleExecute}
                        disabled={!canExecute || isExecuting}
                        className={cn(
                            "h-16 px-10 rounded-2xl font-black text-[11px] uppercase tracking-[0.2em] transition-all relative group overflow-hidden shadow-2xl active:scale-95",
                            canExecute
                                ? "bg-primary text-primary-foreground hover:bg-primary/90 hover:scale-[1.02] shadow-primary/20"
                                : "bg-white/5 text-white/20 border border-white/5 cursor-not-allowed"
                        )}
                    >
                        {isExecuting ? (
                            <div className="flex items-center gap-3">
                                <Loader2 className="h-5 w-5 animate-spin" />
                                <span>Processing Synthesis...</span>
                            </div>
                        ) : (
                            <div className="flex items-center gap-3">
                                <Play className="h-5 w-5 fill-current" />
                                <span>Launch Synthesis Engine</span>
                            </div>
                        )}
                        <div className="absolute inset-x-0 bottom-0 h-1 bg-white/20 scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
                    </Button>
                </div>
            </div>
        </div>
    )
}

function SecurityIndicator({ active, label, color = "primary" }: { active: boolean; label: string; color?: "primary" | "emerald" }) {
    return (
        <div className="flex items-center gap-2">
            <div className={cn(
                "h-2 w-2 rounded-full transition-all duration-500",
                active
                    ? color === 'primary' ? 'bg-primary' : 'bg-success'
                    : "bg-muted border border-border"
            )} />
            <span className={cn(
                "text-[10px] font-semibold tracking-wider uppercase transition-colors",
                active ? "text-foreground" : "text-muted-foreground/50"
            )}>{label}</span>
        </div>
    )
}

function GovernanceLink({ label, value, status }: { label: string; value: string; status: "locked" | "pending" | "active" }) {
    return (
        <div className="flex items-center justify-between group">
            <span className="text-[10px] font-semibold text-muted-foreground/70 group-hover:text-primary transition-colors tracking-tight">{label}</span>
            <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono text-muted-foreground/60">{value}</span>
                <div className={cn(
                    "h-1 w-1 rounded-full",
                    status === "locked" ? "bg-success" : status === "active" ? "bg-indigo-500" : "bg-amber-400"
                )} />
            </div>
        </div>
    )
}
