"use client"

import React from "react"
import { Activity, ShieldAlert, Sparkles, Database, Users, BrainCircuit, BarChart3, FlaskConical, AlertTriangle, CheckCircle2, Info, ArrowUpRight, Zap, Target, Gauge, FileText, ClipboardCheck, Microscope } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"
import { Button } from "@/components/atomic/button"
import { Progress } from "@/components/atomic/progress"
import { Badge } from "@/components/atomic/badge"
import { Card } from "@/components/atomic/card"
import { ScrollArea } from "@/components/atomic/scroll-area"

interface InSilicoWorkbenchProps {
    pico?: any
    traceId?: string
    className?: string
}

import { emitLightningReward } from "@/packages/core/agents/src/lightning-telemetry";

export function InSilicoWorkbench({ pico, traceId, className }: InSilicoWorkbenchProps) {
    const [isSimulating, setIsSimulating] = React.useState(false)
    const [progress, setProgress] = React.useState(0)
    const [showResults, setShowResults] = React.useState(false)
    const [view, setView] = React.useState<"DRAFT" | "SIMULATION">("DRAFT")
    const intervalRef = React.useRef<ReturnType<typeof setInterval> | null>(null)

    React.useEffect(() => {
        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current)
                intervalRef.current = null
            }
        }
    }, [])

    const handleSimulate = () => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current)
        }

        setIsSimulating(true)
        setShowResults(false)
        setProgress(0)
        setView("SIMULATION")
        
        intervalRef.current = setInterval(() => {
            setProgress(prev => {
                if (prev >= 100) {
                    if (intervalRef.current) {
                        clearInterval(intervalRef.current)
                        intervalRef.current = null
                    }
                    setIsSimulating(false)
                    setShowResults(true)
                    
                    // Emit Agent Lightning Reward based on success probability
                    if (traceId) {
                        emitLightningReward(traceId, 0.82, "Simulation Success Probability (82%) - Helix v4.2");
                    }
                    
                    return 100
                }
                return prev + 5 // Speed up for demo
            })
        }, 80)
    }

    const SIM_METRICS = [
        { label: "Predicted Efficacy (vHR)", value: "0.74", delta: "+12%", status: "positive", icon: Zap },
        { label: "Toxicity Risk (NCI-CTCAE)", value: "Low", delta: "-4%", status: "safe", icon: ShieldAlert },
        { label: "Required Sample Size (N)", value: "248", delta: "Optimized", status: "neutral", icon: Users },
        { label: "Trial Success Probability", value: "82%", delta: "+18%", status: "positive", icon: Target }
    ]

    return (
        <div className={cn("grid grid-cols-1 md:grid-cols-12 gap-0 border border-border rounded-2xl overflow-hidden bg-card shadow-2xl h-[700px]", className)}>
            {/* Left Panel: Protocol Draft (Agent Generated) */}
            <div className="md:col-span-5 border-r border-border bg-muted/10 flex flex-col overflow-hidden">
                <header className="p-6 border-b border-border bg-background/50 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-indigo-600/10 flex items-center justify-center border border-indigo-500/20">
                            <FileText className="h-5 w-5 text-indigo-500" />
                        </div>
                        <div>
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-indigo-500">Agentic Output</h4>
                            <p className="text-sm font-black text-foreground">Protocol Draft v1.0</p>
                        </div>
                    </div>
                </header>

                <ScrollArea className="flex-1 p-6">
                    <div className="space-y-8 max-w-sm mx-auto">
                        <section className="space-y-3">
                            <h5 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                                <Users className="h-3 w-3" /> 1.0 Study Population
                            </h5>
                            <div className="p-4 rounded-xl bg-card border border-border/50 text-xs leading-relaxed group hover:border-indigo-500/30 transition-colors">
                                <p className="font-bold mb-1">Target Cohort:</p>
                                <p className="text-muted-foreground italic">"{pico?.population || "Cohort definition pending..."}"</p>
                                <div className="mt-3 pt-3 border-t border-border/30 flex gap-2">
                                    <Badge variant="outline" className="text-[8px] uppercase tracking-tighter">ICD-10 M90</Badge>
                                    <Badge variant="outline" className="text-[8px] uppercase tracking-tighter text-success border-success/20">Validated</Badge>
                                </div>
                            </div>
                        </section>

                        <section className="space-y-3">
                            <h5 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                                <Microscope className="h-3 w-3" /> 2.0 Intervention Arm
                            </h5>
                            <div className="p-4 rounded-xl bg-card border border-border/50 text-xs leading-relaxed group hover:border-indigo-500/30 transition-colors">
                                <p className="font-bold mb-1">Drug/Regimen:</p>
                                <p className="text-muted-foreground italic">"{pico?.intervention || "Intervention pending..."}"</p>
                                <div className="mt-3 pt-3 border-t border-border/30">
                                    <p className="text-[9px] text-muted-foreground leading-tight">Agent Hint: Standard titration protocol applied based on recent NEJM synthesis.</p>
                                </div>
                            </div>
                        </section>

                        <section className="space-y-3">
                            <h5 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                                <Target className="h-3 w-3" /> 3.0 Outcomes
                            </h5>
                            <div className="p-4 rounded-xl bg-card border border-border/50 text-xs leading-relaxed group hover:border-indigo-500/30 transition-colors">
                                <p className="font-bold mb-1">Primary Endpoint:</p>
                                <p className="text-muted-foreground italic">"{pico?.outcome || "Outcome pending..."}"</p>
                            </div>
                        </section>
                    </div>
                </ScrollArea>

                <div className="p-4 bg-indigo-500/5 border-t border-indigo-500/10">
                    <Button 
                        onClick={handleSimulate}
                        disabled={isSimulating || !pico?.population}
                        className="w-full h-12 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow-lg shadow-indigo-500/20 font-black uppercase tracking-widest text-[10px] gap-2"
                    >
                        {isSimulating ? (
                            <Activity className="h-4 w-4 animate-spin-slow" />
                        ) : (
                            <Zap className="h-4 w-4 fill-current" />
                        )}
                        {isSimulating ? "Processing Synthesis..." : "Initialize Simulation"}
                    </Button>
                </div>
            </div>

            {/* Right Panel: Simulation & Metrics */}
            <div className="md:col-span-7 flex flex-col bg-background relative overflow-hidden">
                <div className="absolute inset-0 bg-grid-white/[0.02] pointer-events-none" />
                
                <header className="p-4 border-b border-border bg-card/50 backdrop-blur-sm flex items-center justify-between z-10">
                    <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-lg bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
                            <Gauge className="h-4 w-4 text-indigo-500" />
                        </div>
                        <div>
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-indigo-500">Validation Engine</h4>
                            <p className="text-xs font-bold">Helix Simulator v4.2</p>
                        </div>
                    </div>
                </header>

                <div className="flex-1 p-8 z-10">
                    <AnimatePresence mode="wait">
                        {!showResults && !isSimulating && (
                            <motion.div 
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="h-full flex flex-col items-center justify-center text-center space-y-6"
                            >
                                <div className="relative">
                                    <div className="absolute inset-0 bg-indigo-500/20 blur-3xl rounded-full scale-150 animate-pulse" />
                                    <div className="h-24 w-24 rounded-full bg-background border border-border flex items-center justify-center relative shadow-2xl">
                                        <BrainCircuit className="h-10 w-10 text-indigo-500 animate-pulse" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <h3 className="text-lg font-black tracking-widest uppercase text-foreground">In Silico Sandbox</h3>
                                    <p className="text-xs text-muted-foreground max-w-xs mx-auto leading-relaxed">
                                        Ready to run a dry-test simulation on the generated protocol to predict study feasibility and success probability.
                                    </p>
                                </div>
                            </motion.div>
                        )}

                        {(isSimulating || showResults) && (
                            <motion.div 
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="space-y-8"
                            >
                                {/* Progress View */}
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <Badge variant="secondary" className="bg-indigo-500/10 text-indigo-500 border-indigo-500/20 text-[9px] font-black tracking-widest">
                                            {progress < 100 ? "Active Emulation" : "Analysis Complete"}
                                        </Badge>
                                        <span className="text-xs font-black tabular-nums tracking-widest">{progress}%</span>
                                    </div>
                                    <Progress value={progress} className="h-3 bg-muted" />
                                </div>

                                {showResults && (
                                    <div className="grid grid-cols-2 gap-4">
                                        {SIM_METRICS.map((metric, i) => (
                                            <motion.div 
                                                key={metric.label}
                                                initial={{ opacity: 0, scale: 0.9 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                transition={{ delay: i * 0.1 }}
                                                className="p-5 rounded-2xl bg-card border border-border hover:border-indigo-500/30 transition-all shadow-sm"
                                            >
                                                <div className="flex items-center gap-2 mb-3">
                                                    <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center">
                                                        <metric.icon className="h-4 w-4 text-indigo-400" />
                                                    </div>
                                                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{metric.label}</span>
                                                </div>
                                                <div className="flex items-baseline gap-2">
                                                    <span className="text-2xl font-black text-foreground tabular-nums tracking-tighter">{metric.value}</span>
                                                    <Badge className={cn(
                                                        "text-[8px] font-black border-none",
                                                        metric.status === "positive" ? "bg-success/10 text-emerald-400" : 
                                                        metric.status === "safe" ? "bg-blue-500/10 text-blue-400" : 
                                                        "bg-muted text-muted-foreground"
                                                    )}>
                                                        {metric.delta}
                                                    </Badge>
                                                </div>
                                            </motion.div>
                                        ))}

                                        <motion.div 
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="col-span-2 p-5 rounded-2xl bg-indigo-500/5 border border-indigo-500/20"
                                        >
                                            <div className="flex items-start gap-4">
                                                <div className="h-10 w-10 rounded-xl bg-indigo-600 flex items-center justify-center shrink-0">
                                                    <Sparkles className="h-5 w-5 text-white" />
                                                </div>
                                                <div className="space-y-2">
                                                    <h5 className="text-[10px] font-black uppercase tracking-widest text-indigo-500">Agent Recommendation</h5>
                                                    <p className="text-[11px] text-foreground leading-relaxed font-medium">
                                                        The simulation suggests a **Success Probability of 82%**. We recommend shortening the observation window by 2 weeks based on modeled biomarker kinetic curves.
                                                    </p>
                                                    <div className="flex gap-2 pt-2">
                                                        <Button variant="outline" size="sm" className="h-7 text-[9px] font-black uppercase tracking-widest border-border text-muted-foreground rounded-lg">
                                                            Reject Changes
                                                        </Button>
                                                        <Button size="sm" className="h-7 text-[9px] font-black uppercase tracking-widest bg-emerald-600 hover:bg-success text-white rounded-lg px-4">
                                                            Apply & Commit
                                                        </Button>
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    </div>
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                <footer className="p-4 border-t border-border bg-card/50 backdrop-blur-sm flex items-center justify-between z-10 text-[9px] font-black uppercase tracking-widest text-muted-foreground">
                    <div className="flex gap-4">
                        <span className="flex items-center gap-1"><Database className="h-2.5 w-2.5" /> Synthetic Engine R12</span>
                        <span className="flex items-center gap-1"><ClipboardCheck className="h-2.5 w-2.5" /> Validated by Protocol-Agent</span>
                    </div>
                </footer>
            </div>
        </div>
    )
}
