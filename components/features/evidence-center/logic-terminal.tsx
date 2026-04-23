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
        <div className="flex flex-col h-full w-full bg-background text-foreground font-sans selection:bg-primary/30 overflow-hidden relative">
            {/* Global Noise/Grain Overlay */}
            <div className="absolute inset-0 opacity-[0.03] dark:opacity-10 pointer-events-none z-[100]" style={{ backgroundImage: 'url("https://grains.helix.io/noise.png")' }} />

            {/* 1. Header: Logic Hub */}
            <div className="flex-none h-20 border-b border-border flex items-center justify-between px-8 bg-card/80 backdrop-blur-3xl z-[30] shadow-premium transition-colors">
                <div className="flex items-center gap-5">
                    <div className="h-12 w-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center shadow-lg relative group transition-all hover:bg-primary/20">
                        <Terminal className="h-6 w-6 text-primary group-hover:scale-110 transition-transform" />
                        <div className="absolute -top-1 -right-1 h-3 w-3 bg-emerald-500 rounded-full border-2 border-background shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                    </div>
                    <div>
                        <div className="flex items-center gap-3 mb-0.5">
                            <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary/80">Logic Reconciliation Engine</h2>
                            <div className="h-3 w-[1px] bg-slate-200 dark:bg-border" />
                            <span className="text-[10px] font-bold text-slate-400 dark:text-muted-foreground/60 uppercase">V2.4.0-STABLE</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className="text-xl font-black text-slate-900 dark:text-white tracking-tight">{studyName}</span>
                            <Badge variant="outline" className="text-[9px] font-black bg-slate-100 dark:bg-white/[0.03] border-slate-200 dark:border-white/10 text-slate-400 dark:text-white/40 px-3 py-0.5 rounded-full tracking-widest uppercase">ID: {studyId}</Badge>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="hidden md:flex items-center gap-2.5 px-4 py-2 bg-emerald-500/5 border border-emerald-500/20 rounded-xl shadow-inner">
                        <div className="relative">
                            <div className="w-2 h-2 rounded-full bg-emerald-500" />
                            <div className="absolute inset-0 w-2 h-2 rounded-full bg-emerald-500 animate-ping opacity-60" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-success/80">Stream Integrity: Verified</span>
                    </div>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onCancel}
                        className="text-slate-400 dark:text-muted-foreground hover:text-rose-500 hover:bg-rose-500/10 text-[10px] font-black uppercase tracking-widest h-10 px-5 rounded-xl transition-all border border-transparent hover:border-rose-500/20"
                    >
                        Terminal Abort
                    </Button>
                </div>
            </div>

            {/* 2. Main Scrollable Workspace */}
            <div className="flex-1 overflow-hidden flex">
                {/* Left Side: Insight Sidebar */}
                <div className="w-72 flex-none border-r border-border bg-slate-50 dark:bg-muted/20 flex flex-col p-6 space-y-6 overflow-y-auto custom-scrollbar">
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-muted-foreground">Insight Buffer</h3>
                            <Badge className="bg-primary/10 text-primary border-primary/20 text-[9px] font-black uppercase tracking-widest">{discrepancies.length} Issues</Badge>
                        </div>

                        {discrepancies.length > 0 ? (
                            <div className="space-y-3">
                                {discrepancies.map((d) => (
                                    <motion.div
                                        key={d.id}
                                        onClick={() => setActiveDiscrepancy(d.id)}
                                        className={cn(
                                            "p-4 rounded-2xl border transition-all cursor-pointer group relative overflow-hidden",
                                            activeDiscrepancy === d.id
                                                ? "bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/40 shadow-sm"
                                                : "bg-card border-slate-200 dark:border-border hover:border-primary/30"
                                        )}
                                    >
                                        <div className="flex items-center gap-2 mb-2">
                                            <AlertTriangle className={cn("h-3.5 w-3.5", d.severity === "high" ? "text-rose-500" : "text-amber-500")} />
                                            <span className={cn("text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border",
                                                d.severity === "high" ? "bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-100 dark:border-rose-500/20" : "bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-100 dark:border-amber-500/20"
                                            )}>
                                                {d.severity} Priority
                                            </span>
                                        </div>
                                        <p className="text-xs font-bold text-slate-900 dark:text-foreground leading-relaxed group-hover:text-primary transition-colors">{d.message}</p>

                                        <AnimatePresence>
                                            {activeDiscrepancy === d.id && (
                                                <motion.div
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: "auto", opacity: 1 }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    className="overflow-hidden"
                                                >
                                                    <div className="mt-3 pt-3 border-t border-slate-200 dark:border-border space-y-3">
                                                        <div className="p-3 bg-slate-100 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-border font-mono text-[10px] text-amber-700 dark:text-amber-400 leading-relaxed italic">
                                                            <div className="text-[8px] uppercase tracking-widest text-slate-400 dark:text-muted-foreground/60 mb-2 font-sans font-black">Proposed Patch</div>
                                                            {d.suggestion}
                                                        </div>
                                                        <Button
                                                            size="sm"
                                                            onClick={(e) => {
                                                                e.stopPropagation()
                                                                alert("Tuning logic gates: " + d.suggestion)
                                                            }}
                                                            className="w-full bg-amber-500 hover:bg-amber-600 text-white font-black text-[9px] uppercase tracking-[0.2em] h-9 rounded-xl shadow-lg transition-all active:scale-95"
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
                            <div className="p-6 rounded-2xl bg-emerald-50 dark:bg-emerald-500/5 border border-emerald-100 dark:border-emerald-500/20 text-center space-y-4 shadow-sm">
                                <div className="h-12 w-12 bg-emerald-100 dark:bg-emerald-500/10 rounded-2xl mx-auto flex items-center justify-center border border-emerald-200 dark:border-emerald-500/20">
                                    <ShieldCheck className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black uppercase text-emerald-600 dark:text-emerald-400 tracking-[0.2em] mb-1">Integrity Verified</p>
                                    <p className="text-[11px] text-slate-500 dark:text-muted-foreground font-bold leading-relaxed uppercase tracking-tight opacity-70">Domain logic is perfectly synchronized.</p>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="mt-auto pt-6 border-t border-slate-200 dark:border-border space-y-4">
                        <div className="p-4 rounded-2xl bg-card border border-slate-200 dark:border-border space-y-3 shadow-sm">
                            <h4 className="text-[9px] font-black uppercase tracking-widest text-slate-400 dark:text-muted-foreground">Protocol Engine</h4>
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
                    <div className="flex-1 grid grid-cols-1 xl:grid-cols-2 gap-px bg-slate-200 dark:bg-border overflow-hidden">
                        {/* Primary Pane: R (Study Logic) */}
                        <div className="flex flex-col bg-white dark:bg-slate-950 group min-h-0 relative">
                            <div className={cn(
                                "flex items-center justify-between px-8 py-4 border-b border-slate-200 dark:border-white/5 transition-all sticky top-0 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md z-10",
                                isPrimaryLocked && "bg-emerald-500/[0.02]"
                            )}>
                                <div className="flex items-center gap-4">
                                    <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center transition-all shadow-lg border", isPrimaryLocked ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-success" : "bg-primary/10 border-primary/20 text-primary")}>
                                        <FileCode className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-muted-foreground/40 leading-none mb-1.5">Module Runtime</p>
                                        <span className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider leading-none">{primaryScript.language} Spec</span>
                                    </div>
                                </div>
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => setIsPrimaryLocked(!isPrimaryLocked)}
                                    className={cn(
                                        "h-9 px-5 text-[9px] font-black uppercase tracking-widest rounded-xl transition-all border shadow-sm",
                                        isPrimaryLocked
                                            ? "bg-emerald-500/10 dark:bg-success/10 border-emerald-500/30 dark:border-success/30 text-emerald-600 dark:text-success shadow-emerald-500/10"
                                            : "bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-400 dark:text-white/60 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-white/20"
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
                                    <p className="text-primary/60 mb-8 text-[11px] font-sans font-black border-l-2 border-primary/20 pl-4 py-1 italic uppercase tracking-tight">
                                        // {primaryScript.description}
                                    </p>
                                    <pre className="text-slate-600 dark:text-slate-300 whitespace-pre-wrap leading-[1.8] font-mono">
                                        {primaryScript.code}
                                    </pre>
                                </div>
                                {isPrimaryLocked && (
                                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                        <div className="p-8 rounded-full bg-emerald-500/5 border border-emerald-500/20 backdrop-blur-sm animate-in zoom-in duration-500">
                                            <ShieldCheck className="h-32 w-32 text-emerald-500/10" />
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Validation Pane: Python */}
                        <div className="flex flex-col bg-slate-50 dark:bg-[#0A0B10] group min-h-0 relative border-l border-slate-200 dark:border-white/5">
                            <div className={cn(
                                "flex items-center justify-between px-8 py-4 border-b border-slate-200 dark:border-white/5 transition-all sticky top-0 bg-slate-50/80 dark:bg-[#0A0B10]/80 backdrop-blur-md z-10",
                                isValidationLocked && "bg-emerald-500/[0.02]"
                            )}>
                                <div className="flex items-center gap-4">
                                    <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center transition-all shadow-lg border", isValidationLocked ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-success" : "bg-indigo-500/10 border-indigo-500/20 text-indigo-600 dark:text-indigo-400")}>
                                        <Code2 className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-muted-foreground/40 leading-none mb-1.5">Cross-Validation</p>
                                        <span className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider leading-none">{validationScript.language} Analytics</span>
                                    </div>
                                </div>
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => setIsValidationLocked(!isValidationLocked)}
                                    className={cn(
                                        "h-9 px-5 text-[9px] font-black uppercase tracking-widest rounded-xl transition-all border shadow-sm",
                                        isValidationLocked
                                            ? "bg-emerald-500/10 dark:bg-success/10 border-emerald-500/30 dark:border-success/30 text-emerald-600 dark:text-success shadow-emerald-500/10"
                                            : "bg-white/5 border-slate-200 dark:border-white/10 text-slate-400 dark:text-white/60 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-white/20"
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
                                    <p className="text-indigo-600/60 dark:text-secondary/40 mb-8 text-[11px] font-sans font-black border-l-2 border-indigo-200 dark:border-secondary/20 pl-4 py-1 italic uppercase tracking-tight">
                                        # {validationScript.description}
                                    </p>
                                    <pre className="text-slate-600 dark:text-slate-300 whitespace-pre-wrap leading-[1.8] font-mono">
                                        {validationScript.code}
                                    </pre>
                                </div>
                                {isValidationLocked && (
                                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                        <div className="p-8 rounded-full bg-emerald-500/5 border border-emerald-500/20 backdrop-blur-sm animate-in zoom-in duration-500">
                                            <ShieldCheck className="h-32 w-32 text-emerald-500/10" />
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* 3. Footer: Synthesis Controls */}
            <div className="flex-none h-32 px-12 border-t border-slate-200 dark:border-white/5 bg-slate-50/80 dark:bg-slate-900/60 backdrop-blur-3xl z-[30] flex items-center justify-between shadow-2xl transition-colors">
                <div className="flex items-center gap-12">
                    <div className="space-y-3">
                        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 dark:text-muted-foreground/40">Governance Checksum</span>
                        <div className="flex gap-8">
                            <SecurityIndicator active={isPrimaryLocked} label="Module Integrity" />
                            <SecurityIndicator active={isValidationLocked} label="Cross-Check Integrity" />
                            <SecurityIndicator active={discrepancies.length === 0} label="Zero Variance" color="emerald" />
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-10">
                    <div className="text-right hidden xl:block">
                        <p className="text-[10px] font-black text-slate-900 dark:text-white uppercase tracking-[0.2em] mb-2 leading-none">Authorization Required</p>
                        <p className="text-[10px] text-slate-400 dark:text-muted-foreground/60 font-black max-w-[280px] leading-relaxed uppercase tracking-tighter opacity-80">By triggering synthesis, you certify logic consistency across blackwell runtimes.</p>
                    </div>
                    <Button
                        onClick={handleExecute}
                        disabled={!canExecute || isExecuting}
                        className={cn(
                            "h-16 px-10 rounded-2xl font-black text-[11px] uppercase tracking-[0.3em] transition-all relative group overflow-hidden shadow-2xl active:scale-95",
                            canExecute
                                ? "bg-primary text-primary-foreground hover:bg-primary/90 hover:scale-[1.02] shadow-primary/20"
                                : "bg-slate-100 dark:bg-white/5 text-slate-300 dark:text-white/20 border border-slate-200 dark:border-white/5 cursor-not-allowed"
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
                    ? color === 'primary' ? 'bg-primary' : 'bg-emerald-500'
                    : "bg-slate-200 dark:bg-muted border border-slate-300 dark:border-border"
            )} />
            <span className={cn(
                "text-[10px] font-black tracking-widest uppercase transition-colors",
                active ? "text-slate-900 dark:text-foreground" : "text-slate-400 dark:text-muted-foreground/50"
            )}>{label}</span>
        </div>
    )
}

function GovernanceLink({ label, value, status }: { label: string; value: string; status: "locked" | "pending" | "active" }) {
    return (
        <div className="flex items-center justify-between group">
            <span className="text-[10px] font-black text-slate-400 dark:text-muted-foreground/70 group-hover:text-primary transition-colors tracking-tight uppercase">{label}</span>
            <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono text-slate-500 dark:text-muted-foreground/60">{value}</span>
                <div className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    status === "locked" ? "bg-emerald-500" : status === "active" ? "bg-indigo-500" : "bg-amber-400"
                )} />
            </div>
        </div>
    )
}
