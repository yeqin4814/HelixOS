"use client"

import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  Plus, 
  Search, 
  Zap, 
  MessageSquare, 
  Paperclip,
  ArrowRight,
  Sparkles,
  Command,
  Loader2,
  Globe,
  FlaskConical,
  X,
  Database,
  Pin,
  ShieldCheck
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { FindingCard } from "@/types/research"
import { cn } from "@/lib/utils"
import { toast as sonnerToast } from "sonner"

interface GhostCommandCenterProps {
  onSearch: (query: string, focus?: string, filters?: any) => Promise<void>
  onSynthesize: (prompt: string) => Promise<void>
  onAddFinding: (finding: FindingCard) => Promise<void>
  isSearching: boolean
  isThinking: boolean
  searchResults: FindingCard[]
  activeFindings?: FindingCard[]
  notebookId?: string
  onToggleUpload?: () => void
}

export function GhostCommandCenter({
  onSearch,
  onSynthesize,
  onAddFinding,
  isSearching,
  isThinking,
  searchResults,
  activeFindings,
  notebookId,
  onToggleUpload
}: GhostCommandCenterProps) {
  const [query, setQuery] = useState("")
  const [showResults, setShowResults] = useState(false)
  const [pinnedIds, setPinnedIds] = useState<Set<string>>(new Set())
  const [pinningId, setPinningId] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const ids = new Set<string>()
    activeFindings?.forEach(f => {
       if (f.id) ids.add(String(f.id))
       if (f.sourceId) ids.add(String(f.sourceId))
       if (f.title) ids.add(f.title.toLowerCase().trim())
    })
    setPinnedIds(ids)
  }, [activeFindings])

  const isPinned = (f: FindingCard) => {
    if (!f) return false;
    
    // Check by ID and SourceID in our unified pinned set
    if (f.id && pinnedIds.has(String(f.id))) return true;
    if (f.sourceId && pinnedIds.has(String(f.sourceId))) return true;
    if (f.title && pinnedIds.has(f.title.toLowerCase().trim())) return true;
    
    return false
  }

  const handlePin = async (f: FindingCard) => {
    setPinningId(f.id)
    
    console.log("[SECOND-BRAIN] handlePin triggered for finding:", f.title);
    
    // Add to local set immediately for snappy UI responsiveness
    setPinnedIds(prev => {
        const next = new Set(prev)
        next.add(String(f.id))
        if (f.sourceId) next.add(String(f.sourceId))
        if (f.title) next.add(f.title.toLowerCase().trim())
        return next
    })

    try {
      console.log("[SECOND-BRAIN] calling onAddFinding...");
      await onAddFinding(f);
      console.log("[SECOND-BRAIN] onAddFinding completed successfully");
    } catch (err) {
      console.error("[SECOND-BRAIN] Pinning failed:", err)
      // Rollback local state on failure
      setPinnedIds(prev => {
        const next = new Set(prev);
        next.delete(String(f.id));
        if (f.sourceId) next.delete(String(f.sourceId));
        if (f.title) next.delete(f.title.toLowerCase().trim());
        return next;
      });
    } finally {
      setPinningId(null)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return

    if (query.toLowerCase().startsWith('/search')) {
      const actualQuery = query.replace('/search ', '').trim()
      setShowResults(true)
      await onSearch(actualQuery, 'helix-weighted')
    } else {
      await onSynthesize(query)
      setQuery("")
    }
  }

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    document.addEventListener("keydown", down)
    return () => document.removeEventListener("keydown", down)
  }, [])

  return (
    <div className="fixed bottom-10 left-1/2 -translate-x-1/2 w-full max-w-2xl z-50 px-4">

      <AnimatePresence>
        {(showResults && (searchResults.length > 0 || isSearching)) && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="mb-4 bg-background/90 backdrop-blur-3xl border border-border/40 rounded-[2.5rem] overflow-hidden shadow-[0_30px_100px_rgba(0,0,0,0.5)] max-h-[500px] flex flex-col ring-1 ring-white/10"
          >
            <div className="px-8 py-5 border-b border-border/20 flex items-center justify-between bg-muted/30">
               <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
                     <Zap className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-[0.2em] text-foreground font-fira">Discovery Results</h4>
                    <p className="text-[9px] font-black uppercase tracking-[0.1em] text-muted-foreground/30 font-fira">{searchResults.length} Grounded Findings</p>
                  </div>
               </div>
               <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full hover:bg-muted" onClick={() => setShowResults(false)}>
                 <span className="sr-only">Close discovery results</span>
                 <X className="w-4 h-4" />
               </Button>
            </div>
            <div className="p-4 overflow-y-auto space-y-3 no-scrollbar min-h-[100px]">
              {isSearching && searchResults.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 gap-5">
                  <div className="relative">
                    <div className="absolute inset-[-8px] bg-primary/20 rounded-full blur-xl animate-pulse" />
                    <Loader2 className="w-10 h-10 text-primary animate-spin relative" />
                  </div>
                  <div className="flex flex-col items-center gap-1.5">
                    <p className="text-[11px] font-black uppercase tracking-[0.3em] text-primary font-fira animate-pulse">Launching Discovery Probe</p>
                    <p className="text-[9px] font-bold text-muted-foreground/30 uppercase tracking-widest italic">Querying Medical MCPs & PubMed</p>
                  </div>
                </div>
              ) : searchResults.length > 0 ? (
                searchResults.map((f, i) => (
                  <motion.div
                    key={f.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="group flex flex-col gap-3 p-5 rounded-[2rem] bg-muted/5 border border-border/20 hover:border-primary/30 hover:bg-primary/5 transition-all duration-500"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-background border border-border flex items-center justify-center shrink-0 shadow-sm">
                          {f.type === 'clinical_trial' ? <FlaskConical className="w-5 h-5 text-indigo-500" /> : <Globe className="w-5 h-5 text-emerald-500" />}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-0.5">
                            <Badge variant="outline" className="bg-muted/10 text-[8px] font-black uppercase tracking-widest px-1.5 h-4 border-muted-foreground/20">
                                {f.source || 'Second Brain'}
                            </Badge>
                            {f.year && (
                              <span className="text-[9px] font-bold text-muted-foreground/40">{f.year}</span>
                            )}
                            {f.relevance && (
                              <div className="flex items-center gap-1">
                                <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                                <span className="text-[9px] font-black text-primary uppercase tracking-tighter">{(f.relevance * 100).toFixed(0)}% Match</span>
                              </div>
                            )}
                          </div>
                          <h5 className="text-sm font-bold tracking-tight text-foreground/90 line-clamp-1">{f.title}</h5>
                        </div>
                      </div>
                      <Button 
                        size="sm" 
                        onClick={() => handlePin(f)}
                        disabled={isPinned(f) || pinningId === f.id}
                        className={cn(
                          "rounded-full transition-all h-10 px-4 font-fira text-[9px] font-black uppercase tracking-widest gap-2 shadow-sm shrink-0 border",
                          isPinned(f) 
                            ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500" 
                            : "bg-primary/10 border-primary/20 text-primary hover:bg-primary hover:text-white"
                        )}
                      >
                        {pinningId === f.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : isPinned(f) ? (
                          <Database className="w-3.5 h-3.5" />
                        ) : (
                          <Plus className="w-3.5 h-3.5" />
                        )}
                        {isPinned(f) ? 'Integrated' : 'Integrate'}
                      </Button>
                    </div>
                    <p className="text-[11px] leading-relaxed text-muted-foreground/60 line-clamp-2 px-1">
                      {f.findings}
                    </p>
                  </motion.div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-12 gap-3 text-center">
                   <Search className="w-6 h-6 text-muted-foreground/20" />
                   <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">No intelligence found for this query.</p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative group">
        {/* Glow Effect */}
        <div className={cn(
          "absolute -inset-1 rounded-[2.5rem] blur-2xl opacity-0 group-focus-within:opacity-100 transition-opacity duration-1000 bg-gradient-to-r from-primary/30 to-indigo-500/30"
        )} />
        
        <form 
          onSubmit={handleSubmit}
          className="relative bg-background/80 backdrop-blur-3xl border border-border/40 rounded-[2.2rem] shadow-[0_20px_50px_rgba(0,0,0,0.3)] p-1.5 flex items-center gap-2 ring-1 ring-white/10"
        >
          <div className="flex items-center gap-1.5 p-1.5 bg-muted/20 border border-border/20 rounded-2xl h-14 translate-y-[-2px] ml-1 shrink-0">
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleUpload}
              aria-label="Open ingestion hub"
              className="rounded-xl w-14 h-10 hover:bg-primary/5 text-muted-foreground/30 hover:text-primary transition-all duration-500 group"
            >
              <Paperclip className="w-4 h-4 group-hover:scale-110 transition-transform" />
            </Button>
          </div>

          <Input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Synthesize, search, or update your Second Brain..."
            className="flex-1 bg-transparent border-none focus-visible:ring-0 text-sm font-medium placeholder:text-muted-foreground/30 h-14"
          />

          <div className="flex items-center gap-2 pr-2">
             <AnimatePresence mode="wait">
               {isSearching || isThinking ? (
                 <motion.div
                   key="loader"
                   initial={{ opacity: 0, scale: 0.8 }}
                   animate={{ opacity: 1, scale: 1 }}
                   exit={{ opacity: 0, scale: 0.8 }}
                   className="w-12 h-12 flex items-center justify-center"
                 >
                   <Loader2 className="w-5 h-5 text-primary animate-spin" />
                 </motion.div>
               ) : (
                 <Button
                    type="submit"
                    size="icon"
                    className="w-12 h-12 rounded-full text-white bg-primary hover:scale-110 active:scale-95 transition-all shadow-xl"
                 >
                   <ArrowRight className="w-5 h-5" />
                 </Button>
               )}
             </AnimatePresence>
          </div>
        </form>
      </div>
    </div>
  )
}
