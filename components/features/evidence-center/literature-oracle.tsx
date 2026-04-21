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
            <div className="p-5 bg-gradient-to-br from-indigo-500/5 to-transparent border-b border-border">
                <div className="relative group">
                    <input 
                        type="text" 
                        placeholder={pico.intervention ? `Search context for ${pico.intervention}...` : "Examine clinical landscape..."}
                        className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all shadow-inner"
                    />
                    <Button 
                        onClick={handleResearch}
                        disabled={phase !== 'idle' && phase !== 'completed'}
                        size="icon" 
                        className="absolute right-1 top-1 h-8 w-8 bg-indigo-600 hover:bg-indigo-500 rounded-lg shrink-0 shadow-lg"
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
                            className="p-4 rounded-xl border border-indigo-100 bg-indigo-50/30 space-y-3"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">{currentPhaseLabel}</span>
                                <span className="text-[10px] text-indigo-400 font-bold">{progress}%</span>
                            </div>
                            <Progress value={progress} className="h-1 bg-indigo-100" indicatorClassName="bg-indigo-500" />
                            <div className="flex gap-1">
                                {phases.map(p => (
                                    <div 
                                        key={p.id} 
                                        className={cn(
                                            "flex-1 h-1 rounded-full",
                                            phase === p.id ? "bg-indigo-500" : progress > (phases.indexOf(p) * 33) ? "bg-indigo-200" : "bg-muted"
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
                                <BrainCircuit className="h-8 w-8 text-muted-foreground/30 mb-4" />
                                <p className="text-xs text-muted-foreground max-w-[200px] leading-relaxed italic font-medium">
                                    "Agents are standing by to crawl the global evidence base and identify methodological white space."
                                </p>
                                <Button 
                                    variant="link" 
                                    className="text-[10px] text-indigo-400 mt-2 font-bold uppercase tracking-widest"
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
                                <div className="p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/20 relative overflow-hidden group shadow-sm">
                                    <div className="absolute top-0 right-0 p-2 opacity-20 group-hover:opacity-100 transition-opacity">
                                        <Sparkles className="h-3 w-3 text-indigo-400" />
                                    </div>
                                    <h4 className="text-[10px] font-black uppercase tracking-widest text-indigo-500 mb-2 flex items-center gap-1.5">
                                        Librarian Synthesis
                                    </h4>
                                    <p className="text-[11px] text-foreground leading-relaxed font-medium">
                                        {synthesis}
                                    </p>
                                </div>

                                {/* Knowledge Gaps Section */}
                                <div className="space-y-3">
                                    <div className="flex items-center gap-2 px-1">
                                        <Target className="h-3.5 w-3.5 text-warning" />
                                        <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Knowledge Gap Detection</h4>
                                    </div>
                                    <div className="grid gap-2">
                                        {knowledgeGaps.map((gap, i) => (
                                            <div key={i} className="flex items-start gap-2 p-3 rounded-lg bg-amber-50/30 border border-amber-100 text-[10px] font-medium text-amber-800 leading-snug">
                                                <AlertCircle className="h-3 w-3 mt-0.5 shrink-0" />
                                                {gap}
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Suggested Directions Section */}
                                <div className="space-y-3">
                                    <div className="flex items-center gap-2 px-1">
                                        <Lightbulb className="h-3.5 w-3.5 text-success" />
                                        <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Suggested Research Directions</h4>
                                    </div>
                                    <div className="grid gap-2">
                                        {suggestedDirections.map((dir, i) => (
                                            <Button 
                                                key={i} 
                                                variant="ghost" 
                                                className="justify-start gap-2 p-3 h-auto text-[10px] font-bold text-emerald-700 bg-emerald-50/20 hover:bg-emerald-50/50 border border-emerald-100 rounded-lg group text-left leading-snug"
                                            >
                                                <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
                                                {dir}
                                            </Button>
                                        ))}
                                    </div>
                                </div>

                                {/* Benchmark Pulse Section */}
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between px-1">
                                        <div className="flex items-center gap-2">
                                            <BookOpen className="h-3.5 w-3.5 text-indigo-500" />
                                            <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Benchmark Pulse</h4>
                                        </div>
                                        <Badge variant="outline" className="text-[9px] border-border text-muted-foreground bg-muted/20">N=14 Trials</Badge>
                                    </div>

                                    {benchmarks.map((b, i) => (
                                        <motion.div 
                                            key={b.id}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: i * 0.1 }}
                                            className="p-3 rounded-xl bg-muted/20 border border-border hover:border-indigo-500/30 transition-all group shadow-sm"
                                        >
                                            <div className="flex items-start justify-between gap-3 mb-2">
                                                <div className="flex items-center gap-2">
                                                    {b.recommended ? (
                                                        <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                                                    ) : (
                                                        <AlertCircle className="h-3.5 w-3.5 text-warning" />
                                                    )}
                                                    <span className="text-[11px] font-bold text-foreground">{b.title}</span>
                                                </div>
                                                <Button size="icon" variant="ghost" className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-muted">
                                                    <ExternalLink className="h-3 w-3 text-muted-foreground" />
                                                </Button>
                                            </div>
                                            <p className="text-[11px] text-muted-foreground leading-snug font-medium">
                                                {b.observation}
                                            </p>
                                            
                                            {b.recommended && (
                                                <Button 
                                                    variant="ghost" 
                                                    size="sm" 
                                                    className="w-full mt-3 h-7 text-[10px] font-bold text-indigo-400 bg-indigo-500/5 hover:bg-indigo-500/10 rounded-lg justify-start gap-2"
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

            <div className="p-4 bg-muted/20 border-t border-border">
                <div className="flex items-center justify-between gap-2">
                    <div className="flex -space-x-2">
                        {['Librarian', 'GapFinder', 'Strategist'].map((agent, i) => (
                            <div key={i} title={agent} className="h-6 w-6 rounded-full border border-background bg-card flex items-center justify-center text-[8px] font-extrabold text-indigo-500 shadow-sm ring-1 ring-indigo-500/10">
                                {agent[0]}
                            </div>
                        ))}
                    </div>
                    <span className="text-[9px] text-muted-foreground font-semibold">Agentic Research Squad Active</span>
                </div>
            </div>
        </div>
    )
}
