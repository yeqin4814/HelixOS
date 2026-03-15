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
        <div className="flex flex-col h-full w-full bg-background text-foreground font-sans selection:bg-primary/30 overflow-hidden">
            {/* 1. Header: Logic Hub */}
            <div className="flex-none h-16 border-b border-border flex items-center justify-between px-6 bg-card/50 backdrop-blur-xl z-[30]">
                <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shadow-sm relative group">
                        <Terminal className="h-5 w-5 text-primary group-hover:scale-110 transition-transform" />
                        <div className="absolute -top-1 -right-1 h-2.5 w-2.5 bg-emerald-500 rounded-full border-2 border-background" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2 mb-0.5">
                            <h2 className="text-[10px] font-semibold uppercase tracking-wider text-primary">Logic Reconciliation</h2>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-base font-bold text-foreground tracking-tight">{studyName}</span>
                            <Badge variant="outline" className="text-[10px] font-mono bg-muted/50 border-border text-muted-foreground py-0">ID: {studyId}</Badge>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-emerald-50 border border-emerald-100 rounded-lg">
                        <div className="relative">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            <div className="absolute inset-0 w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                        </div>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700">Verification Active</span>
                    </div>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onCancel}
                        className="text-muted-foreground hover:text-red-600 hover:bg-red-50 text-[10px] font-bold uppercase tracking-wider h-8 px-3 rounded-lg transition-all"
                    >
                        Abort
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
                                            <AlertTriangle className={cn("h-3.5 w-3.5", d.severity === "high" ? "text-red-500" : "text-amber-500")} />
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
                                                            className="w-full bg-amber-500 text-white hover:bg-amber-600 font-bold text-[9px] uppercase tracking-wider h-8 rounded-lg shadow-sm"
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
                        {/* Primary Pane: R */}
                        <div className="flex flex-col bg-background group min-h-0 relative">
                            <div className={cn(
                                "flex items-center justify-between px-6 py-3 border-b border-border transition-all sticky top-0 bg-background z-10",
                                isPrimaryLocked && "bg-emerald-50/30"
                            )}>
                                <div className="flex items-center gap-3">
                                    <div className={cn("h-8 w-8 rounded-lg flex items-center justify-center transition-all shadow-sm", isPrimaryLocked ? "bg-emerald-100 text-emerald-600" : "bg-blue-100 text-blue-600")}>
                                        <FileCode className="h-4 w-4" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60 leading-none mb-1">Module</p>
                                        <span className="text-xs font-bold text-foreground uppercase tracking-tight leading-none">{primaryScript.language} Runtime</span>
                                    </div>
                                </div>
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => setIsPrimaryLocked(!isPrimaryLocked)}
                                    className={cn(
                                        "h-8 px-3 text-[9px] font-bold uppercase tracking-wider rounded-lg transition-all border",
                                        isPrimaryLocked
                                            ? "bg-emerald-50 border-emerald-200 text-emerald-600"
                                            : "bg-muted/50 border-border text-muted-foreground hover:text-foreground"
                                    )}
                                >
                                    {isPrimaryLocked ? <div className="flex items-center gap-1.5"><Lock className="h-3 w-3" /> Locked</div> : "Lock Protocol"}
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
                                        <div className="p-8 rounded-full bg-emerald-500/5 border border-emerald-500/20 backdrop-blur-sm animate-in zoom-in duration-500">
                                            <ShieldCheck className="h-32 w-32 text-emerald-500/10" />
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Validation Pane: Python */}
                        <div className="flex flex-col bg-background group min-h-0 relative border-l border-border">
                            <div className={cn(
                                "flex items-center justify-between px-6 py-3 border-b border-border transition-all sticky top-0 bg-background z-10",
                                isValidationLocked && "bg-indigo-50/30"
                            )}>
                                <div className="flex items-center gap-3">
                                    <div className={cn("h-8 w-8 rounded-lg flex items-center justify-center transition-all shadow-sm", isValidationLocked ? "bg-emerald-100 text-emerald-600" : "bg-indigo-100 text-indigo-600")}>
                                        <Code2 className="h-4 w-4" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60 leading-none mb-1">Cross-Validation</p>
                                        <span className="text-xs font-bold text-foreground uppercase tracking-tight leading-none">{validationScript.language} Analytics</span>
                                    </div>
                                </div>
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => setIsValidationLocked(!isValidationLocked)}
                                    className={cn(
                                        "h-8 px-3 text-[9px] font-bold uppercase tracking-wider rounded-lg transition-all border",
                                        isValidationLocked
                                            ? "bg-emerald-50 border-emerald-200 text-emerald-600"
                                            : "bg-muted/50 border-border text-muted-foreground hover:text-foreground"
                                    )}
                                >
                                    {isValidationLocked ? <div className="flex items-center gap-1.5"><Lock className="h-3 w-3" /> Locked</div> : "Lock Protocol"}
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
            <div className="flex-none h-24 px-8 border-t border-border bg-card/80 backdrop-blur-xl z-[30] flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-8">
                    <div className="space-y-2">
                        <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">Integrity Status</span>
                        <div className="flex gap-4">
                            <SecurityIndicator active={isPrimaryLocked} label="Module locked" />
                            <SecurityIndicator active={isValidationLocked} label="Validation locked" />
                            <SecurityIndicator active={discrepancies.length === 0} label="Zero Variance" color="emerald" />
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-6">
                    <div className="text-right hidden xl:block">
                        <p className="text-[10px] font-bold text-foreground uppercase tracking-wider mb-1">Authorization Required</p>
                        <p className="text-[9px] text-muted-foreground font-semibold max-w-[240px] leading-tight">By launching, you certify logic consistency across runtimes for study-{studyId}.</p>
                    </div>
                    <Button
                        onClick={handleExecute}
                        disabled={!canExecute || isExecuting}
                        className={cn(
                            "h-12 px-8 rounded-xl font-bold text-xs uppercase tracking-wider transition-all relative group overflow-hidden shadow-sm active:scale-95",
                            canExecute
                                ? "bg-primary text-primary-foreground hover:bg-primary/90 shadow-primary/10"
                                : "bg-muted text-muted-foreground/50 cursor-not-allowed"
                        )}
                    >
                        {isExecuting ? (
                            <div className="flex items-center gap-2">
                                <Loader2 className="h-4 w-4 animate-spin" />
                                <span>Running Synthesis...</span>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <Play className="h-4 w-4 fill-current" />
                                <span>Execute Synthesis</span>
                            </div>
                        )}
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
                    status === "locked" ? "bg-emerald-500" : status === "active" ? "bg-indigo-500" : "bg-amber-400"
                )} />
            </div>
        </div>
    )
}
