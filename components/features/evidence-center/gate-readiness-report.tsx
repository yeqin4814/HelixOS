"use client"

import React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
    Lock, 
    X, 
    Sparkles, 
    ArrowRight, 
    FileWarning, 
    ShieldAlert,
    BrainCircuit,
    Zap
} from "lucide-react"
import { Button } from "@/components/atomic/button"
import { cn } from "@/lib/utils"

interface GateReadinessReportProps {
    isOpen: boolean;
    onClose: () => void;
    missing: string[];
    currentStage: string;
    nextStage: string;
    onAssist?: (artifact: string) => void;
    onPushback?: () => void;
}

export function GateReadinessReport({
    isOpen,
    onClose,
    missing,
    currentStage,
    nextStage,
    onAssist,
    onPushback
}: GateReadinessReportProps) {
    if (!isOpen) return null;

    const getStageLabel = (s: string) => {
        const mapping: Record<string, string> = {
            intake: "Protocol Design",
            feasibility: "Data Feasibility",
            analytic_design: "Analytic Model",
            execution_review: "Execution Review",
            governance: "Governance",
            reporting: "Evidence Output",
            completed: "Study Closed"
        };
        return mapping[s] || s;
    };

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-slate-950/40 backdrop-blur-md"
            >
                <motion.div
                    initial={{ scale: 0.9, y: 20, opacity: 0 }}
                    animate={{ scale: 1, y: 0, opacity: 1 }}
                    exit={{ scale: 0.9, y: 20, opacity: 0 }}
                    className="w-full max-w-xl bg-card/95 border border-border/50 shadow-2xl rounded-[32px] overflow-hidden flex flex-col"
                >
                    {/* Header: The Analysis Pulse */}
                    <div className="p-8 border-b border-border/40 bg-gradient-to-br from-indigo-500/5 to-rose-500/5 relative">
                        <div className="absolute top-0 right-0 p-4">
                            <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full h-10 w-10 hover:bg-muted/50">
                                <X className="h-5 w-5 text-muted-foreground" />
                            </Button>
                        </div>
                        
                        <div className="flex items-center gap-4 mb-6">
                            <div className="h-16 w-16 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center shadow-inner">
                                <Lock className="h-8 w-8 text-rose-500 animate-pulse" />
                            </div>
                            <div>
                                <h3 className="text-2xl font-black text-foreground uppercase tracking-tight italic leading-none">Gate Logic Halted</h3>
                                <div className="flex items-center gap-2 mt-2">
                                    <span className="text-[10px] font-black text-rose-500 uppercase tracking-widest bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/10">Incomplete Readiness</span>
                                    <span className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest">• Pre-Specification Firewall Engaged</span>
                                </div>
                            </div>
                        </div>

                        <div className="p-4 rounded-2xl bg-muted/40 border border-border/60 flex items-center justify-between gap-6">
                            <div className="flex flex-col">
                                <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Exit Point</span>
                                <span className="text-sm font-bold text-foreground">{getStageLabel(currentStage)}</span>
                            </div>
                            <div className="h-1 w-12 bg-border relative overflow-hidden flex items-center justify-center rounded-full">
                                <div className="absolute inset-0 bg-rose-500/20" />
                                <Lock className="h-2.5 w-2.5 text-rose-500 absolute" />
                            </div>
                            <div className="flex flex-col items-end">
                                <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Target Entry</span>
                                <span className="text-sm font-bold text-slate-400">{getStageLabel(nextStage)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Content: The Gap Analysis */}
                    <div className="flex-1 p-8 space-y-6">
                        <div>
                            <h4 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                                <ShieldAlert className="h-3 w-3 text-rose-500" /> Detected Gaps in Evidence Path
                            </h4>
                            <div className="space-y-3">
                                {missing.map((artifact) => (
                                    <motion.div 
                                        key={artifact}
                                        whileHover={{ x: 4 }}
                                        className="p-4 rounded-2xl border border-border bg-muted/20 group flex items-center justify-between transition-colors hover:border-indigo-500/30"
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className="h-10 w-10 rounded-xl bg-background border border-border flex items-center justify-center text-muted-foreground/40 group-hover:text-warning transition-colors">
                                                <FileWarning className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <p className="text-xs font-black text-foreground uppercase tracking-tight italic">{artifact.replace('_', ' ')} Required</p>
                                                <p className="text-[10px] text-muted-foreground font-medium mt-0.5">Required for {getStageLabel(nextStage)} verification.</p>
                                            </div>
                                        </div>
                                        <Button 
                                            size="sm" 
                                            variant="outline" 
                                            onClick={() => onAssist?.(artifact)}
                                            className="h-8 rounded-lg text-[10px] font-black uppercase tracking-widest border-indigo-200 text-indigo-700 bg-indigo-50 hover:bg-indigo-100 hover:scale-[1.02] shadow-sm flex items-center gap-2"
                                        >
                                            <Sparkles className="h-3 w-3" /> Assist with Scribe
                                        </Button>
                                    </motion.div>
                                ))}
                            </div>
                        </div>

                        {/* Recommendation */}
                        <div className="p-4 rounded-2xl bg-indigo-600/5 border border-indigo-500/10 flex items-start gap-4">
                            <BrainCircuit className="h-5 w-5 text-indigo-500 mt-0.5" />
                            <div className="flex-1">
                                <p className="text-[11px] font-bold text-foreground">AI Supervisor Recommendation:</p>
                                <p className="text-[10px] text-muted-foreground leading-relaxed mt-1">
                                    The gate logic is strictly enforced to ensure ICH-E9(R1) compliance. Please use the **Logic Terminal** in the {getStageLabel(currentStage)} view or ask the **Librarian Agent** to synthesize the missing pre-specification requirements.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Footer: Close/Action */}
                    <div className="p-6 border-t border-border/40 bg-muted/10 flex items-center justify-between px-8 gap-4">
                        <div className="flex items-center gap-4">
                            <Button variant="ghost" onClick={onClose} className="text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-foreground">
                                Address Gaps
                            </Button>
                            {onPushback && (
                                <Button 
                                    variant="outline"
                                    onClick={onPushback} 
                                    className="h-12 border-rose-500/20 text-rose-500 hover:bg-rose-500/10 rounded-2xl text-[10px] font-black uppercase tracking-widest gap-2 shadow-sm"
                                >
                                    Push to Protocol
                                </Button>
                            )}
                        </div>
                        <Button 
                            className="bg-foreground text-background hover:bg-foreground/90 rounded-2xl h-12 px-8 font-black text-[11px] uppercase tracking-widest gap-3 shadow-xl group transition-all"
                        >
                            Ask OS Supervisor
                            <Zap className="h-4 w-4 group-hover:scale-110" />
                        </Button>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    )
}
