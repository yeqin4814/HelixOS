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
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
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
        <div className="flex flex-col h-full w-full bg-[#02040a] text-foreground font-sans selection:bg-primary/30 overflow-hidden">
            {/* 1. Sticky Header: Logic Hub Branding */}
            <div className="flex-none h-20 border-b border-white/5 flex items-center justify-between px-8 bg-[#050814]/80 backdrop-blur-2xl z-[30]">
                <div className="flex items-center gap-5">
                    <div className="h-12 w-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center shadow-[inset_0_0_20px_rgba(var(--primary),0.1)] relative group">
                        <Terminal className="h-6 w-6 text-primary group-hover:scale-110 transition-transform" />
                        <div className="absolute -top-1 -right-1 h-3 w-3 bg-emerald-500 rounded-full border-2 border-[#050814]" />
                    </div>
                    <div>
                        <div className="flex items-center gap-3 mb-1">
                            <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-primary/80 italic leading-none">Logic Reconciliation Engine</h2>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className="text-lg font-black text-white uppercase tracking-tight leading-none">{studyName}</span>
                            <Badge variant="outline" className="text-[10px] font-mono bg-white/5 border-white/10 text-muted-foreground py-0">ID: {studyId}</Badge>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="hidden md:flex items-center gap-3 px-4 py-2 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl">
                        <div className="relative">
                            <div className="w-2 h-2 rounded-full bg-emerald-500" />
                            <div className="absolute inset-0 w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500/80">Agent Verification Stream Active</span>
                    </div>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onCancel}
                        className="text-muted-foreground hover:text-red-400 hover:bg-red-400/5 text-[10px] font-black uppercase tracking-widest h-10 px-4 rounded-xl transition-all"
                    >
                        Abort Synthesis
                    </Button>
                </div>
            </div>

            {/* 2. Main Scrollable Workspace */}
            <div className="flex-1 overflow-hidden flex">
                {/* Left Side: Insight Sidebar */}
                <div className="w-80 flex-none border-r border-white/5 bg-[#050814]/40 flex flex-col p-8 space-y-8 backdrop-blur-md overflow-y-auto custom-scrollbar">
                    <div className="space-y-6">
                        <div className="flex items-center justify-between">
                            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/60">Insight Buffer</h3>
                            <Badge className="bg-primary/20 text-primary border-none text-[9px] font-black uppercase">{discrepancies.length} Issues</Badge>
                        </div>

                        {discrepancies.length > 0 ? (
                            <div className="space-y-4">
                                {discrepancies.map((d) => (
                                    <motion.div
                                        key={d.id}
                                        onClick={() => setActiveDiscrepancy(d.id)}
                                        className={cn(
                                            "p-5 rounded-2xl border transition-all cursor-pointer group relative overflow-hidden",
                                            activeDiscrepancy === d.id
                                                ? "bg-amber-500/10 border-amber-500/40 shadow-lg shadow-amber-500/5"
                                                : "bg-white/[0.02] border-white/5 hover:border-white/20"
                                        )}
                                    >
                                        <div className="flex items-center gap-2 mb-3">
                                            <AlertTriangle className={cn("h-4 w-4", d.severity === "high" ? "text-red-400" : "text-amber-400")} />
                                            <span className={cn("text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border",
                                                d.severity === "high" ? "bg-red-400/10 text-red-400 border-red-400/20" : "bg-amber-400/10 text-amber-400 border-amber-400/20"
                                            )}>
                                                {d.severity} Priority
                                            </span>
                                        </div>
                                        <p className="text-[12px] font-bold text-slate-300 leading-relaxed group-hover:text-white transition-colors">{d.message}</p>

                                        <AnimatePresence>
                                            {activeDiscrepancy === d.id && (
                                                <motion.div
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: "auto", opacity: 1 }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    className="overflow-hidden"
                                                >
                                                    <div className="mt-4 pt-4 border-t border-white/5 space-y-4">
                                                        <div className="p-3 bg-black/40 rounded-xl border border-white/5 font-mono text-[10px] text-amber-400/80 leading-relaxed">
                                                            <div className="text-[8px] uppercase tracking-widest text-muted-foreground/40 mb-2 font-sans font-black">AI Proposed Patch</div>
                                                            {d.suggestion}
                                                        </div>
                                                        <Button
                                                            size="sm"
                                                            onClick={(e) => {
                                                                e.stopPropagation()
                                                                alert("Tuning logic gates: " + d.suggestion)
                                                            }}
                                                            className="w-full bg-amber-500 text-black hover:bg-amber-400 font-black text-[9px] uppercase tracking-widest h-9 rounded-xl shadow-lg shadow-amber-500/10"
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
                            <div className="p-8 rounded-[2rem] bg-emerald-500/5 border border-emerald-500/10 text-center space-y-5 shadow-inner">
                                <div className="h-16 w-16 bg-emerald-500/10 rounded-3xl mx-auto flex items-center justify-center border border-emerald-500/20">
                                    <ShieldCheck className="h-8 w-8 text-emerald-400/80" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black uppercase text-emerald-400 tracking-[0.2em] mb-2">Integrity Verified</p>
                                    <p className="text-[11px] text-muted-foreground/60 leading-relaxed font-medium">Domain logic is perfectly synchronized across runtimes.</p>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="mt-auto pt-8 border-t border-white/5 space-y-6">
                        <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 space-y-4">
                            <h4 className="text-[9px] font-black uppercase tracking-[0.3em] text-muted-foreground/60 leading-none">Governance Engine</h4>
                            <div className="space-y-3">
                                <GovernanceLink label="Primary Hash" value="0x8f2...ae4" status="locked" />
                                <GovernanceLink label="Validation Layer" value="0xc12...99d" status="pending" />
                                <GovernanceLink label="Audit Log" value="Streaming" status="active" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Side: Code Forge */}
                <div className="flex-1 bg-[#02040a] overflow-hidden flex flex-col">
                    <div className="flex-1 grid grid-cols-1 xl:grid-cols-2 gap-px bg-white/5 overflow-hidden">
                        {/* Primary Pane: R */}
                        <div className="flex flex-col bg-[#02040a] group min-h-0 relative">
                            <div className={cn(
                                "flex items-center justify-between px-6 py-3 border-b border-white/5 transition-all sticky top-0 bg-[#02040a] z-10",
                                isPrimaryLocked && "bg-emerald-500/[0.03]"
                            )}>
                                <div className="flex items-center gap-4">
                                    <div className={cn("h-8 w-8 rounded-lg flex items-center justify-center transition-all", isPrimaryLocked ? "bg-emerald-500/10 text-emerald-400" : "bg-blue-500/10 text-blue-400")}>
                                        <FileCode className="h-4 w-4" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 leading-none mb-1">Domain Module</p>
                                        <span className="text-xs font-black text-white/90 uppercase tracking-tight leading-none">{primaryScript.language} Runtime</span>
                                    </div>
                                </div>
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => setIsPrimaryLocked(!isPrimaryLocked)}
                                    className={cn(
                                        "h-8 px-4 text-[9px] font-black uppercase tracking-widest rounded-xl transition-all border",
                                        isPrimaryLocked
                                            ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                                            : "bg-white/5 border-white/10 text-muted-foreground hover:text-white"
                                    )}
                                >
                                    {isPrimaryLocked ? <div className="flex items-center gap-2"><Lock className="h-3 w-3" /> Locked</div> : "Lock Protocol"}
                                </Button>
                            </div>
                            <div className={cn(
                                "flex-1 font-mono text-xs overflow-auto relative custom-scrollbar p-6 lg:p-10",
                                isPrimaryLocked && "opacity-40 select-none grayscale-[0.8]"
                            )}>
                                <div className="max-w-3xl leading-relaxed">
                                    <p className="text-primary/40 mb-8 italic text-[11px] font-sans font-bold border-l-2 border-primary/20 pl-4 py-1">
                                        // {primaryScript.description}
                                    </p>
                                    <pre className="text-slate-300 whitespace-pre-wrap leading-[1.8]">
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
                        <div className="flex flex-col bg-[#02040a] group min-h-0 relative border-l border-white/5">
                            <div className={cn(
                                "flex items-center justify-between px-6 py-3 border-b border-white/5 transition-all sticky top-0 bg-[#02040a] z-10",
                                isValidationLocked && "bg-indigo-500/[0.03]"
                            )}>
                                <div className="flex items-center gap-4">
                                    <div className={cn("h-8 w-8 rounded-lg flex items-center justify-center transition-all", isValidationLocked ? "bg-emerald-500/10 text-emerald-400" : "bg-indigo-500/10 text-indigo-400")}>
                                        <Code2 className="h-4 w-4" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 leading-none mb-1">Cross-Validation</p>
                                        <span className="text-xs font-black text-white/90 uppercase tracking-tight leading-none">{validationScript.language} Analytics</span>
                                    </div>
                                </div>
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => setIsValidationLocked(!isValidationLocked)}
                                    className={cn(
                                        "h-8 px-4 text-[9px] font-black uppercase tracking-widest rounded-xl transition-all border",
                                        isValidationLocked
                                            ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                                            : "bg-white/5 border-white/10 text-muted-foreground hover:text-white"
                                    )}
                                >
                                    {isValidationLocked ? <div className="flex items-center gap-2"><Lock className="h-3 w-3" /> Locked</div> : "Lock Protocol"}
                                </Button>
                            </div>
                            <div className={cn(
                                "flex-1 font-mono text-xs overflow-auto relative custom-scrollbar p-6 lg:p-10",
                                isValidationLocked && "opacity-40 select-none grayscale-[0.8]"
                            )}>
                                <div className="max-w-3xl leading-relaxed">
                                    <p className="text-secondary/40 mb-8 italic text-[11px] font-sans font-bold border-l-2 border-secondary/20 pl-4 py-1">
                                        # {validationScript.description}
                                    </p>
                                    <pre className="text-slate-300 whitespace-pre-wrap leading-[1.8]">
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

            {/* 3. Sticky Action Footer */}
            <div className="flex-none h-28 px-8 border-t border-white/5 bg-[#050814]/95 backdrop-blur-2xl z-[30] flex items-center justify-between shadow-[0_-10px_30px_rgba(0,0,0,0.4)]">
                <div className="flex items-center gap-10">
                    <div className="space-y-2">
                        <span className="text-[9px] font-black uppercase tracking-[0.3em] text-muted-foreground/60 leading-none">Integrity Matrix</span>
                        <div className="flex gap-6">
                            <SecurityIndicator active={isPrimaryLocked} label="Primary Protocol" />
                            <SecurityIndicator active={isValidationLocked} label="Validation Layer" />
                            <SecurityIndicator active={discrepancies.length === 0} label="Zero Variance" color="emerald" />
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-6">
                    <div className="text-right hidden xl:block">
                        <p className="text-[10px] font-black text-white/60 uppercase tracking-widest leading-none mb-1">Final Authorization Required</p>
                        <p className="text-[9px] text-muted-foreground/40 font-bold max-w-xs leading-tight">By launching the engine, you certify logic consistency across R/Python domains for STUDY-{studyId}.</p>
                    </div>
                    <Button
                        onClick={handleExecute}
                        disabled={!canExecute || isExecuting}
                        className={cn(
                            "h-16 px-12 rounded-[1.25rem] font-black text-xs uppercase tracking-[0.3em] transition-all relative group overflow-hidden shadow-2xl active:scale-95",
                            canExecute
                                ? "bg-primary text-black hover:bg-white shadow-primary/20 hover:shadow-primary/40"
                                : "bg-white/5 text-muted-foreground/30 border border-white/5 cursor-not-allowed"
                        )}
                    >
                        {isExecuting ? (
                            <div className="flex items-center gap-3">
                                <Loader2 className="h-5 w-5 animate-spin" />
                                <span>Retime RWE Run...</span>
                            </div>
                        ) : (
                            <div className="flex items-center gap-3">
                                <Play className="h-5 w-5 fill-current" />
                                <span>Launch Causal Engine</span>
                            </div>
                        )}
                        {canExecute && !isExecuting && (
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                        )}
                    </Button>
                </div>
            </div>
        </div>
    )
}

function SecurityIndicator({ active, label, color = "primary" }: { active: boolean; label: string; color?: "primary" | "emerald" }) {
    return (
        <div className="flex items-center gap-2.5">
            <div className={cn(
                "h-2 w-2 rounded-full transition-all duration-500",
                active
                    ? `bg-${color === 'primary' ? 'primary' : 'emerald-500'} shadow-[0_0_10px_rgba(var(--${color === 'primary' ? 'primary' : 'emerald-500'}),0.6)]`
                    : "bg-white/5 border border-white/10"
            )} />
            <span className={cn(
                "text-[10px] font-black tracking-tight uppercase transition-colors",
                active ? "text-white" : "text-muted-foreground/30"
            )}>{label}</span>
        </div>
    )
}

function GovernanceLink({ label, value, status }: { label: string; value: string; status: "locked" | "pending" | "active" }) {
    return (
        <div className="flex items-center justify-between group">
            <span className="text-[10px] font-bold text-muted-foreground/70 group-hover:text-white transition-colors uppercase tracking-tight">{label}</span>
            <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono text-slate-500">{value}</span>
                <div className={cn(
                    "h-1 w-1 rounded-full animate-pulse",
                    status === "locked" ? "bg-emerald-500" : status === "active" ? "bg-indigo-500" : "bg-amber-500/40"
                )} />
            </div>
        </div>
    )
}
