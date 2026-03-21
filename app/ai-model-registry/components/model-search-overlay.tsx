"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Search, Loader2, BrainCircuit, ExternalLink, X, Cpu } from "lucide-react"
import { searchAIModels } from "@/lib/services/marketplace/search-service"
import { useRouter } from "next/navigation"

export function ModelSearchOverlay({ 
    query, 
    onClose,
    onSelect
}: { 
    query: string; 
    onClose: () => void;
    onSelect: (model: any) => void;
}) {
    const [results, setResults] = useState<any[]>([])
    const [isSearching, setIsSearching] = useState(false)
    const router = useRouter()

    useEffect(() => {
        if (!query.trim()) {
            setResults([])
            return
        }

        const timer = setTimeout(async () => {
            setIsSearching(true)
            const data = await searchAIModels(query)
            setResults(data)
            setIsSearching(false)
        }, 300)

        return () => clearTimeout(timer)
    }, [query])

    return (
        <AnimatePresence>
            {query.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="absolute top-full left-0 right-0 mt-2 z-50 overflow-hidden rounded-2xl border border-border glass-heavy shadow-2xl backdrop-blur-xl"
                    style={{ maxHeight: '450px' }}
                >
                    <div className="p-2 border-b border-border/40 flex items-center justify-between bg-muted/20">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-primary/60 px-3 flex items-center gap-2">
                            {isSearching ? <Loader2 className="h-3 w-3 animate-spin" /> : <BrainCircuit className="h-3 w-3" />}
                            {isSearching ? 'Scanning AI Registry...' : `Found ${results.length} Models`}
                        </span>
                        <button onClick={onClose} className="p-1.5 hover:bg-muted rounded-lg transition-colors">
                            <X className="h-3 w-3" />
                        </button>
                    </div>

                    <div className="overflow-y-auto" style={{ maxHeight: '400px' }}>
                        {isSearching && results.length === 0 && (
                            <div className="p-12 flex flex-col items-center justify-center gap-4">
                                <Loader2 className="h-6 w-6 animate-spin text-primary opacity-50" />
                                <p className="text-xs font-medium text-muted-foreground">Searching verified models for "{query}"...</p>
                            </div>
                        )}

                        {!isSearching && results.length === 0 && (
                            <div className="p-12 text-center">
                                <p className="text-sm font-medium text-muted-foreground">No models found in registry.</p>
                                <p className="text-[10px] uppercase tracking-wider text-muted-foreground/40 mt-1">Try 'llama', 'gpt', or 'BERT'</p>
                            </div>
                        )}

                        <div className="p-1 space-y-1">
                            {results.map((item, index) => (
                                <motion.div
                                    key={item.id}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.03 }}
                                    onClick={() => onSelect(item)}
                                    className="flex items-center gap-4 p-3 rounded-xl hover:bg-primary/5 cursor-pointer group transition-all"
                                >
                                    <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all border border-primary/20">
                                        <Cpu className="h-5 w-5" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <h4 className="text-sm font-bold text-foreground truncate">{item.name}</h4>
                                            <span className="px-1.5 py-0.5 rounded-md bg-muted/50 text-[9px] font-bold uppercase tracking-wider text-muted-foreground">
                                                {item.domain}
                                            </span>
                                        </div>
                                        <p className="text-xs text-muted-foreground truncate opacity-70 mt-0.5">{item.description || item.purpose}</p>
                                    </div>
                                    <div className="opacity-0 group-hover:opacity-100 transition-opacity pr-2">
                                        <ExternalLink className="h-4 w-4 text-primary" />
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}
