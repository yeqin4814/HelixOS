"use client"

import React from "react"
import { Search, BookOpen, ExternalLink, Sparkles, Filter, CheckCircle2, AlertCircle, Quote } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"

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

export function LiteratureOracle({ pico, onApplyToPico, className }: LiteratureOracleProps) {
    const [isSearching, setIsSearching] = React.useState(false)
    const [synthesis, setSynthesis] = React.useState<string | null>(null)
    const [benchmarks, setBenchmarks] = React.useState<any[]>([])

    const handleResearch = async () => {
        setIsSearching(true)
        // Simulate deep research via Librarian Graph
        setTimeout(() => {
            setSynthesis("Across 14 analyzed trials, the standard of care for the target cohort has pivoted towards triple-combination therapy. Your proposed dual-therapy exclusion criteria may result in significant selection bias relative to contemporary real-world benchmarks.")
            setBenchmarks([
                { id: 1, title: "Standard of Care (SoC) Convergence", observation: "85% of recent Phase III trials include Daratumumab as a baseline.", recommended: true },
                { id: 2, title: "Outcome Sensitivity", observation: "PFS-2 is increasingly preferred over OS as a primary endpoint for early lines.", recommended: false },
                { id: 3, title: "Washout Period", observation: "Median washout period of 30 days is standard for previous proteasome inhibitor exposure.", recommended: true }
            ])
            setIsSearching(false)
        }, 2000)
    }

    return (
        <div className={cn("flex flex-col h-full", className)}>
            <div className="p-5 bg-gradient-to-br from-indigo-500/5 to-transparent">
                <div className="relative group">
                    <input 
                        type="text" 
                        placeholder={pico.intervention ? `Search context for ${pico.intervention}...` : "Examine clinical landscape..."}
                        className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all shadow-inner"
                    />
                    <Button 
                        onClick={handleResearch}
                        disabled={isSearching}
                        size="icon" 
                        className="absolute right-1 top-1 h-8 w-8 bg-indigo-600 hover:bg-indigo-500 rounded-lg shrink-0 shadow-lg"
                    >
                        {isSearching ? <div className="h-3 w-3 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Search className="h-4 w-4 text-white" />}
                    </Button>
                </div>
            </div>

            <ScrollArea className="flex-1">
                <div className="p-5 space-y-6">
                    <AnimatePresence mode="wait">
                        {!synthesis ? (
                            <motion.div 
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="flex flex-col items-center justify-center py-12 text-center"
                            >
                                <Quote className="h-8 w-8 text-muted-foreground/30 mb-4" />
                                <p className="text-xs text-muted-foreground max-w-[200px] leading-relaxed italic font-medium">
                                    "Evidence remains theoretical until validated against the global literature substrate."
                                </p>
                                <Button 
                                    variant="link" 
                                    className="text-[10px] text-indigo-400 mt-2 font-bold uppercase tracking-widest"
                                    onClick={handleResearch}
                                >
                                    Initialize Literature Pulse
                                </Button>
                            </motion.div>
                        ) : (
                            <motion.div 
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="space-y-6"
                            >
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

                                <div className="space-y-3">
                                    <div className="flex items-center justify-between px-1">
                                        <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Benchmark Pulse</h4>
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
                                                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                                                    ) : (
                                                        <AlertCircle className="h-3.5 w-3.5 text-amber-500" />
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
                        {[1, 2, 3].map(i => (
                            <div key={i} className="h-5 w-5 rounded-full border border-background bg-muted flex items-center justify-center text-[8px] font-bold text-muted-foreground shadow-sm">
                                {String.fromCharCode(64 + i)}
                            </div>
                        ))}
                    </div>
                    <span className="text-[9px] text-muted-foreground font-semibold">3 Contextual Peer Links Active</span>
                </div>
            </div>
        </div>
    )
}
