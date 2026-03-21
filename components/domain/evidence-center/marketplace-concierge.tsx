"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Sparkles, Database, ArrowUpRight, Loader2, Search, BrainCircuit, ExternalLink, Activity, Info } from "lucide-react"
import { searchEnterpriseCatalog, searchDataProducts } from "@/lib/services/marketplace-om"
import { Domain } from "@/lib/domain/marketplace/domain"
import { AssetDetails } from "@/lib/domain/asset-types"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

interface MarketplaceConciergeProps {
    pico: {
        population?: string | null
        intervention?: string | null
        comparator?: string | null
        outcome?: string | null
    }
    onSelectSource?: (source: any) => void
    className?: string
}

export function MarketplaceConcierge({
    pico,
    onSelectSource,
    className
}: MarketplaceConciergeProps) {
    const [recommendations, setRecommendations] = useState<any[]>([])
    const [isSearching, setIsSearching] = useState(false)
    const [activePicoField, setActivePicoField] = useState<string | null>(null)

    // Determine what to search for based on PICO
    const searchQuery = [
        pico.population,
        pico.intervention,
        pico.comparator,
        pico.outcome
    ].filter(Boolean).join(" ")

    useEffect(() => {
        if (!searchQuery.trim()) {
            setRecommendations([])
            return
        }

        const timer = setTimeout(async () => {
            setIsSearching(true)
            try {
                const [datasets, products] = await Promise.all([
                    searchEnterpriseCatalog(searchQuery),
                    searchDataProducts(searchQuery)
                ])
                
                // Combine and score (simulated scoring)
                const combined = [...products, ...datasets].map((item, idx) => ({
                    ...item,
                    matchScore: Math.floor(95 - (idx * 5) - (Math.random() * 5)),
                    matchReason: item.type === "Data Product" 
                        ? "Enterprise-certified product matching specific therapy area."
                        : `Contains critical variables: [${["Diagnosis", "Treatment", "Progression"].slice(0, 2 + (idx % 2)).join(", ")}]`
                }))

                setRecommendations(combined.slice(0, 5))
            } catch (err) {
                console.error("Concierge search failed:", err)
            } finally {
                setIsSearching(false)
            }
        }, 800)

        return () => clearTimeout(timer)
    }, [searchQuery])

    return (
        <div className={cn("flex flex-col h-full bg-muted/30 border-l border-border animate-in slide-in-from-right duration-500", className)}>
            <div className="p-6 border-b border-border bg-background/50 backdrop-blur-xl">
                <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-lg bg-indigo-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
                            <Sparkles className="h-4 w-4" />
                        </div>
                        <h3 className="text-sm font-bold tracking-tight text-foreground uppercase tracking-widest text-[11px]">Marketplace Concierge</h3>
                    </div>
                    {isSearching && <Loader2 className="h-3 w-3 animate-spin text-primary" />}
                </div>
                <p className="text-[10px] font-medium text-muted-foreground leading-relaxed">
                    Agentically matching your PICO design to verified enterprise data sources in real-time.
                </p>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {searchQuery.trim() === "" ? (
                    <div className="flex flex-col items-center justify-center h-full text-center p-8">
                        <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-4">
                            <Info className="h-6 w-6 text-muted-foreground/40" />
                        </div>
                        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground/40 italic">Define PICO to start discovery</p>
                    </div>
                ) : recommendations.length === 0 && !isSearching ? (
                    <div className="flex flex-col items-center justify-center h-full text-center p-8">
                        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground/40 italic">Scanning Enterprise Catalog...</p>
                    </div>
                ) : (
                    <>
                        <div className="flex items-center gap-2 px-2 pb-2">
                            <BrainCircuit className="h-3 w-3 text-primary" />
                            <span className="text-[10px] font-bold uppercase tracking-widest text-primary/80">Intelligent Matches</span>
                        </div>
                        
                        <AnimatePresence mode="popLayout">
                            {recommendations.map((item, idx) => (
                                <motion.div
                                    key={item.id}
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    transition={{ delay: idx * 0.1 }}
                                    className="group relative rounded-2xl border border-border bg-card p-4 hover:border-primary/30 transition-all cursor-pointer shadow-sm hover:shadow-md"
                                    onClick={() => onSelectSource?.(item)}
                                >
                                    <div className="flex justify-between items-start mb-3">
                                        <div className={cn(
                                            "h-9 w-9 rounded-xl border flex items-center justify-center transition-colors shadow-inner",
                                            item.type === "Data Product" 
                                                ? "bg-amber-500/10 border-amber-200 text-amber-600 group-hover:bg-amber-500 group-hover:text-white"
                                                : "bg-blue-500/10 border-blue-200 text-blue-600 group-hover:bg-blue-500 group-hover:text-white"
                                        )}>
                                            {item.type === "Data Product" ? <Sparkles className="h-5 w-5" /> : <Database className="h-5 w-5" />}
                                        </div>
                                        <div className="flex flex-col items-end">
                                            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600">
                                                <span className="text-[10px] font-bold">{item.matchScore}%</span>
                                                <Activity className="h-2.5 w-2.5" />
                                            </div>
                                            <span className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground/40 mt-1">{item.type || "Dataset"}</span>
                                        </div>
                                    </div>

                                    <h4 className="text-xs font-bold text-foreground mb-1 group-hover:text-primary transition-colors truncate">{item.title}</h4>
                                    <p className="text-[10px] text-muted-foreground line-clamp-2 leading-relaxed mb-3 opacity-70">
                                        {item.description}
                                    </p>

                                    <div className="flex flex-col gap-2 pt-3 border-t border-border/40">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground/60">Match Rationale</span>
                                            <ArrowUpRight className="h-3 w-3 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                                        </div>
                                        <p className="text-[10px] font-medium text-foreground bg-muted/40 p-2 rounded-lg leading-tight border border-border/20 italic">
                                            "{item.matchReason}"
                                        </p>
                                    </div>
                                    
                                    <div className="mt-3 flex items-center justify-between">
                                        <div className="flex gap-1">
                                            {item.standards?.slice(0, 2).map((s: string) => (
                                                <span key={s} className="px-1.5 py-0.5 rounded bg-muted text-[8px] font-bold text-muted-foreground uppercase">{s}</span>
                                            ))}
                                        </div>
                                        <span className="text-[8px] font-black uppercase tracking-widest text-blue-500 bg-blue-500/10 px-1.5 py-0.5 rounded border border-blue-500/20">{item.domain}</span>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </>
                )}
            </div>

            <div className="p-4 border-t border-border bg-background/50">
                <Button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold h-10 px-6 rounded-xl shadow-lg shadow-indigo-500/20 gap-2 text-[10px] uppercase tracking-wider">
                    <ExternalLink className="h-3.5 w-3.5" />
                    Open Evidence Desk
                </Button>
            </div>
        </div>
    )
}
