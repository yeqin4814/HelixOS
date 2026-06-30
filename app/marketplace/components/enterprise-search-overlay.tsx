"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Loader2, Database, Sparkles, ExternalLink, X } from "lucide-react"
import { searchEnterpriseCatalog, searchDataProducts } from "@/lib/services/marketplace/search-service"
import { useRouter } from "next/navigation"

export function EnterpriseSearchOverlay({ 
    query, 
    onClose
}: { 
    query: string; 
    onClose: () => void;
    onQueryChange?: (q: string) => void;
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
            try {
                const [datasets, products] = await Promise.all([
                    searchEnterpriseCatalog(query),
                    searchDataProducts(query)
                ])
                setResults([...products, ...datasets])
            } catch (err) {
                console.error("Search failed:", err)
            } finally {
                setIsSearching(false)
            }
        }, 300)

        return () => clearTimeout(timer)
    }, [query])

    const handleSelect = (item: any) => {
        if (item.type === "Data Product") {
            router.push(`/marketplace/products?q=${encodeURIComponent(item.title)}`)
        } else {
            router.push(`/marketplace/datasets/${item.id}`)
        }
        onClose()
    }

    return (
        <AnimatePresence>
            {query.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="absolute top-full left-0 right-0 mt-2 z-50 overflow-hidden rounded-xl border border-border glass-heavy shadow-2xl backdrop-blur-xl"
                    style={{ maxHeight: '450px' }}
                >
                    <div className="p-2.5 border-b border-border/40 flex items-center justify-between bg-muted/20">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 px-3">
                            {isSearching ? 'Searching Catalog' : `Found ${results.length} Matches`}
                        </span>
                        <button onClick={onClose} className="p-1.5 hover:bg-muted rounded-lg transition-colors" aria-label="Close search results">
                            <X className="h-3 w-3" />
                        </button>
                    </div>

                    <div className="overflow-y-auto" style={{ maxHeight: '400px' }}>
                        {isSearching && results.length === 0 && (
                            <div className="p-12 flex flex-col items-center justify-center gap-4">
                                <Loader2 className="h-7 w-7 animate-spin text-primary opacity-50" />
                                <p className="text-xs font-medium text-muted-foreground">Finding catalog matches for “{query}”...</p>
                            </div>
                        )}

                        {!isSearching && results.length === 0 && (
                            <div className="p-12 text-center">
                                <p className="text-sm font-medium text-muted-foreground">No matches yet.</p>
                                <p className="text-[10px] uppercase tracking-wider text-muted-foreground/40 mt-1">Try a vendor, dataset, use case, or region</p>
                            </div>
                        )}

                        <div className="p-1 space-y-1">
                            {results.map((item, index) => (
                                <motion.div
                                    key={item.id + (item.type || '')}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.03 }}
                                    onClick={() => handleSelect(item)}
                                    className="flex items-center gap-4 p-3 rounded-xl hover:bg-primary/5 cursor-pointer group transition-all border border-transparent hover:border-primary/10"
                                    role="button"
                                    tabIndex={0}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter" || e.key === " ") {
                                            e.preventDefault()
                                            handleSelect(item)
                                        }
                                    }}
                                >
                                    <div className={`h-10 w-10 rounded-xl flex items-center justify-center transition-all border border-transparent shadow-sm
                                        ${item.type === 'Data Product' 
                                            ? 'bg-amber-500/10 text-amber-600 group-hover:bg-amber-500 group-hover:text-white' 
                                            : 'bg-blue-500/10 text-blue-600 group-hover:bg-blue-500 group-hover:text-white'}`}>
                                        {item.type === 'Data Product' ? <Sparkles className="h-5 w-5" /> : <Database className="h-5 w-5" />}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <h4 className="text-sm font-bold text-foreground truncate">{item.title}</h4>
                                            <span className={`px-1.5 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider 
                                                ${item.type === 'Data Product' ? 'bg-amber-500/10 text-amber-600' : 'bg-blue-500/10 text-blue-600'}`}>
                                                {item.type || 'Dataset'}
                                            </span>
                                            <span className="px-1.5 py-0.5 rounded-md bg-muted/50 text-[9px] font-bold uppercase tracking-wider text-muted-foreground">
                                                {item.domain}
                                            </span>
                                        </div>
                                        <p className="text-xs text-muted-foreground truncate opacity-70 mt-0.5">{item.description}</p>
                                    </div>
                                    <div className="opacity-0 group-hover:opacity-100 transition-opacity pr-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-primary">
                                        <span>Open</span>
                                        <ExternalLink className="h-4 w-4 text-primary" />
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>

                    {results.length > 0 && (
                        <div className="p-3 border-t border-border/40 bg-muted/20 text-center">
                            <button 
                                onClick={() => router.push(`/marketplace/datasets?q=${encodeURIComponent(query)}`)}
                                className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary hover:text-primary/70 transition-colors"
                            >
                                View All Results In Directory &rarr;
                            </button>
                        </div>
                    )}
                </motion.div>
            )}
        </AnimatePresence>
    )
}
