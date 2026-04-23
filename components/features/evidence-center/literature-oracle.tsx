"use client"

import React from "react"
import { Search, BookOpen, ExternalLink, Sparkles, Filter, CheckCircle2, AlertCircle, Quote, BrainCircuit, Target, Lightbulb, ArrowRight } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"
import { Button } from "@/components/atomic/button"
import { Card } from "@/components/atomic/card"
import { Badge } from "@/components/atomic/badge"
import { ScrollArea } from "@/components/atomic/scroll-area"
import { Progress } from "@/components/atomic/progress"

interface LiteratureOracleProps {
    pico: {
        population?: string | null
        intervention?: string | null
        comparator?: string | null
        outcome?: string | null
    }
    onApplyToPico?: (updates: any) => void
    className?: string
}

type SearchPhase = 'idle' | 'pubmed' | 'gap_analysis' | 'synthesis' | 'completed';

export function LiteratureOracle({ pico, onApplyToPico, className }: LiteratureOracleProps) {
    const [phase, setPhase] = React.useState<SearchPhase>('idle');
    const [progress, setProgress] = React.useState(0);
    const [synthesis, setSynthesis] = React.useState<string | null>(null)
    const [benchmarks, setBenchmarks] = React.useState<any[]>([])
    const [knowledgeGaps, setKnowledgeGaps] = React.useState<string[]>([])
    const [suggestedDirections, setSuggestedDirections] = React.useState<string[]>([])

    const phases: Array<{ id: SearchPhase; label: string }> = [
        { id: 'pubmed', label: 'Querying PubMed/medRxiv...' },
        { id: 'gap_analysis', label: 'Detecting Knowledge Gaps...' },
        { id: 'synthesis', label: 'Finalizing Agentic Synthesis...' }
    ];

    const handleResearch = async () => {
        setPhase('pubmed');
        setProgress(20);
        
        // Phase 1: PubMed
        setTimeout(() => {
            setPhase('gap_analysis');
            setProgress(50);
            
            // Phase 2: Gap Analysis
            setTimeout(() => {
                setPhase('synthesis');
                setProgress(85);
                
                // Final Phase
                setTimeout(() => {
                    setSynthesis("Across 14 analyzed trials, the standard of care for the target cohort has pivoted towards triple-combination therapy. Your proposed dual-therapy exclusion criteria may result in significant selection bias relative to contemporary real-world benchmarks.")
                    setBenchmarks([
                        { id: 1, title: "Standard of Care (SoC) Convergence", observation: "85% of recent Phase III trials include Daratumumab as a baseline.", recommended: true },
                        { id: 2, title: "Outcome Sensitivity", observation: "PFS-2 is increasingly preferred over OS as a primary endpoint for early lines.", recommended: false },
                        { id: 3, title: "Washout Period", observation: "Median washout period of 30 days is standard for previous proteasome inhibitor exposure.", recommended: true }
                    ])
                    setKnowledgeGaps([
                        "Lack of long-term safety data for triple combination in patients over 85.",
                        "Inconsistent reporting of patient-reported outcomes (PROs) across real-world cohorts.",
                        "Variant-specific efficacy data for the current intervention in Asian sub-populations is sparse."
                    ])
                    setSuggestedDirections([
                        "Transition to a Bayesian Adaptive Design to handle small sub-populations.",
                        "Incorporate a Decentralized Trial (DCT) model to increase diversity.",
                        "Focus on 'Time to Next Treatment' as a surrogate for overall survival."
                    ])
                    setPhase('completed');
                    setProgress(100);
                }, 1500);
            }, 1200);
        }, 1000);
    }

    const currentPhaseLabel = phases.find(p => p.id === phase)?.label || "Literature Pulse Active";

    return (
        <div className={cn("flex flex-col h-full bg-card", className)}>
            <div className="p-5 bg-gradient-to-br from-primary/5 to-transparent border-b border-border">
                <div className="relative group">
                    <input 
                        type="text" 
                        placeholder={pico.intervention ? `Search context for ${pico.intervention}...` : "Examine clinical landscape..."}
                        className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all shadow-inner"
                    />
                    <Button 
                        onClick={handleResearch}
                        disabled={phase !== 'idle' && phase !== 'completed'}
                        size="icon" 
                        className="absolute right-1 top-1 h-8 w-8 bg-primary hover:bg-primary/90 rounded-lg shrink-0 shadow-lg"
                    >
                        {phase !== 'idle' && phase !== 'completed' ? (
                            <div className="h-3 w-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                            <Search className="h-4 w-4 text-white" />
                        )}
                    </Button>
                </div>
            </div>

            <ScrollArea className="flex-1">
                <div className="p-5 space-y-6">
                    {phase !== 'idle' && phase !== 'completed' && (
                        <motion.div 
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="p-4 rounded-xl border border-primary/20 bg-primary/5 space-y-3"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-[10px] font-black text-primary uppercase tracking-widest">{currentPhaseLabel}</span>
                                <span className="text-[10px] text-primary font-bold">{progress}%</span>
                            </div>
                            <Progress value={progress} className="h-1 bg-primary/10" indicatorClassName="bg-primary" />
                            <div className="flex gap-1">
                                {phases.map(p => (
                                    <div 
                                        key={p.id} 
                                        className={cn(
                                            "flex-1 h-1 rounded-full",
                                            phase === p.id ? "bg-primary" : progress > (phases.indexOf(p) * 33) ? "bg-primary/40" : "bg-muted"
                                        )} 
                                    />
                                ))}
                            </div>
                        </motion.div>
                    )}

                    <AnimatePresence mode="wait">
                        {phase === 'idle' ? (
                            <motion.div 
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="flex flex-col items-center justify-center py-12 text-center"
                            >
                                <BrainCircuit className="h-8 w-8 text-slate-300 dark:text-muted-foreground/30 mb-4" />
                                <p className="text-xs text-slate-600 dark:text-muted-foreground max-w-[200px] leading-relaxed italic font-bold uppercase tracking-tight opacity-80">
                                    "Agents are standing by to crawl the global evidence base and identify methodological white space."
                                </p>
                                <Button 
                                    variant="link" 
                                    className="text-[10px] text-primary mt-4 font-black uppercase tracking-[0.2em] hover:no-underline hover:text-primary/80"
                                    onClick={handleResearch}
                                >
                                    Initialize Literature Pulse
                                </Button>
                            </motion.div>
                        ) : phase === 'completed' && (
                            <motion.div 
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="space-y-6"
                            >
                                {/* Synthesis Section */}
                                <div className="p-5 rounded-2xl bg-primary/5 border border-primary/20 relative overflow-hidden group shadow-sm transition-colors">
                                    <div className="absolute top-0 right-0 p-3 opacity-20 group-hover:opacity-100 transition-opacity">
                                        <Sparkles className="h-3.5 w-3.5 text-primary" />
                                    </div>
                                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary mb-3 flex items-center gap-1.5 italic">
                                        Librarian Synthesis
                                    </h4>
                                    <p className="text-[11px] text-foreground leading-relaxed font-bold uppercase opacity-90 tracking-tight">
                                        {synthesis}
                                    </p>
                                </div>

                                {/* Knowledge Gaps Section */}
                                <div className="space-y-3">
                                    <div className="flex items-center gap-2 px-1">
                                        <Target className="h-3.5 w-3.5 text-amber-500" />
                                        <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-muted-foreground">Knowledge Gap Detection</h4>
                                    </div>
                                    <div className="grid gap-2">
                                        {knowledgeGaps.map((gap, i) => (
                                            <div key={i} className="flex items-start gap-2 p-3.5 rounded-xl bg-warning/5 border border-warning/20 text-[10px] font-black text-warning leading-snug uppercase tracking-tight italic">
                                                <AlertCircle className="h-3.5 w-3.5 mt-0.5 shrink-0 text-warning" />
                                                {gap}
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Suggested Directions Section */}
                                <div className="space-y-3">
                                    <div className="flex items-center gap-2 px-1">
                                        <Lightbulb className="h-3.5 w-3.5 text-emerald-500" />
                                        <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-muted-foreground">Suggested Research Directions</h4>
                                    </div>
                                    <div className="grid gap-2">
                                        {suggestedDirections.map((dir, i) => (
                                            <Button 
                                                key={i} 
                                                variant="ghost" 
                                                className="justify-start gap-3 p-3.5 h-auto text-[10px] font-black text-success bg-success/5 hover:bg-success/10 border border-success/20 rounded-xl group text-left leading-snug uppercase tracking-tight"
                                            >
                                                <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform text-success" />
                                                {dir}
                                            </Button>
                                        ))}
                                    </div>
                                </div>

                                {/* Benchmark Pulse Section */}
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between px-1">
                                        <div className="flex items-center gap-2">
                                            <BookOpen className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                                            <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-muted-foreground">Benchmark Pulse</h4>
                                        </div>
                                        <Badge variant="outline" className="text-[9px] border-slate-200 dark:border-border text-slate-500 dark:text-muted-foreground bg-slate-50 dark:bg-muted/20 px-2 font-black uppercase tracking-widest">N=14 Trials</Badge>
                                    </div>

                                    {benchmarks.map((b, i) => (
                                        <motion.div 
                                            key={b.id}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: i * 0.1 }}
                                            className="p-4 rounded-2xl bg-card border border-slate-200 dark:border-border hover:border-indigo-500/30 transition-all group shadow-sm hover:shadow-md"
                                        >
                                            <div className="flex items-start justify-between gap-3 mb-2">
                                                <div className="flex items-center gap-2">
                                                    {b.recommended ? (
                                                        <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-success" />
                                                    ) : (
                                                        <AlertCircle className="h-4 w-4 text-amber-600 dark:text-warning" />
                                                    )}
                                                    <span className="text-[11px] font-black text-slate-900 dark:text-foreground uppercase tracking-tight">{b.title}</span>
                                                </div>
                                                <Button size="icon" variant="ghost" className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-slate-100 dark:hover:bg-muted">
                                                    <ExternalLink className="h-3.5 w-3.5 text-slate-400 dark:text-muted-foreground" />
                                                </Button>
                                            </div>
                                            <p className="text-[11px] text-slate-600 dark:text-muted-foreground leading-relaxed font-bold uppercase opacity-70 tracking-tight">
                                                {b.observation}
                                            </p>
                                            
                                            {b.recommended && (
                                                <Button 
                                                    variant="ghost" 
                                                    size="sm" 
                                                    className="w-full mt-4 h-9 text-[10px] font-black text-primary bg-primary/5 hover:bg-primary/10 rounded-xl justify-start gap-2 uppercase tracking-widest transition-all"
                                                    onClick={() => onApplyToPico?.(b)}
                                                >
                                                    Adopt Recommendation
                                                </Button>
                                            )}
                                        </motion.div>
                                    ))}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </ScrollArea>

            <div className="p-4 bg-slate-50 dark:bg-muted/20 border-t border-slate-200 dark:border-border">
                <div className="flex items-center justify-between gap-2">
                    <div className="flex -space-x-2">
                        {['Librarian', 'GapFinder', 'Strategist'].map((agent, i) => (
                            <div key={i} title={agent} className="h-7 w-7 rounded-full border border-white dark:border-background bg-white dark:bg-card flex items-center justify-center text-[10px] font-black text-indigo-600 dark:text-indigo-500 shadow-sm ring-1 ring-indigo-500/10 dark:ring-indigo-500/20">
                                {agent[0]}
                            </div>
                        ))}
                    </div>
                    <span className="text-[9px] text-slate-500 dark:text-muted-foreground font-black uppercase tracking-widest italic opacity-70">Agentic Research Squad Active</span>
                </div>
            </div>
        </div>
    )
}
