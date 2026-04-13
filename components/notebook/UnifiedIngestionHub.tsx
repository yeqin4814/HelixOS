"use client"

import React, { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  Search, 
  Upload, 
  Link as LinkIcon, 
  Globe, 
  FileUp, 
  Loader2, 
  Sparkles, 
  ArrowRight,
  Database,
  Plus,
  ShieldCheck,
  Zap,
  Activity,
  Microscope,
  Calendar,
  ChevronDown,
  X
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Progress } from "@/components/ui/progress"
import { toast as sonnerToast } from "sonner"
import { ingestFileAction, ingestUrlAction } from "@/lib/actions/research/ingestion-actions"
import { FindingCard } from "@/types/research"

interface UnifiedIngestionHubProps {
  notebookId: string | undefined
  activeFindings?: FindingCard[]
  onSearch: (query: string, focus: string, filters?: any) => void
  isSearching: boolean
  searchResults: FindingCard[]
  onAddFinding: (finding: FindingCard) => Promise<void>
  onIngestionComplete?: () => void
}

type IngestionType = 'scout' | 'upload' | 'url'

export function UnifiedIngestionHub({ 
  notebookId, 
  activeFindings,
  onSearch, 
  isSearching,
  searchResults,
  onAddFinding,
  onIngestionComplete 
}: UnifiedIngestionHubProps) {
  const [activeType, setActiveType] = useState<IngestionType>('scout')
  const [query, setQuery] = useState("")
  const [url, setUrl] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [showFilters, setShowFilters] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Scout Filters (from ResearchScouter)
  const [activeStrategy, setActiveStrategy] = useState("helix-weighted")
  const [evidenceLevel, setEvidenceLevel] = useState("all")
  const [population, setPopulation] = useState("human")
  const [timeHorizon, setTimeHorizon] = useState("all")

  const [pinnedIds, setPinnedIds] = useState<Set<string>>(new Set())
  const [pinningId, setPinningId] = useState<string | null>(null)

  // Sync pinned state from props whenever activeFindings change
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

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return
    onSearch(query, activeStrategy, { evidenceLevel, population, timeHorizon })
  }

  const handlePin = async (f: FindingCard) => {
    if (!notebookId) {
      sonnerToast.error("Please create or select a Research Notebook first.");
      return;
    }
    console.log("[SECOND-BRAIN] handlePin (Hub) triggered for finding:", f.title);
    
    // Add to local set immediately for snappy UI responsiveness
    setPinnedIds(prev => {
        const next = new Set(prev)
        next.add(String(f.id))
        if (f.sourceId) next.add(String(f.sourceId))
        if (f.title) next.add(f.title.toLowerCase().trim())
        return next
    })

    try {
      console.log("[SECOND-BRAIN] calling onAddFinding (Hub)...");
      await onAddFinding(f);
      console.log("[SECOND-BRAIN] onAddFinding (Hub) completed successfully");
    } catch (err) {
      console.error("[SECOND-BRAIN] Ingestion hub pinning failed:", err)
      // Rollback local state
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

  const handleUrlSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!url.trim() || !notebookId) return
    
    setIsProcessing(true)
    setProgress(30)
    try {
      const res = await ingestUrlAction(notebookId, url)
      setProgress(100)
      if (res.success) {
        sonnerToast.success("URL ingested into notebook context")
        setUrl("")
        onIngestionComplete?.()
      } else {
        sonnerToast.error(res.error || "Failed to ingest URL")
      }
    } catch (err) {
      sonnerToast.error("Direct ingestion failure")
    } finally {
      setTimeout(() => {
        setIsProcessing(false)
        setProgress(0)
      }, 500)
    }
  }

  const handleFile = async (file: File) => {
    if (!notebookId) {
      sonnerToast.error("Initialize a notebook first")
      return
    }
    
    setIsProcessing(true)
    setProgress(20)
    try {
      const reader = new FileReader()
      reader.onload = async (e) => {
        const base64 = (e.target?.result as string).split(',')[1]
        setProgress(60)
        const res = await ingestFileAction(notebookId, file.name, base64)
        setProgress(100)
        if (res.success) {
          sonnerToast.success(`Integrated ${file.name}`)
          onIngestionComplete?.()
        } else {
          sonnerToast.error(res.error || "Extraction failed")
        }
        setIsProcessing(false)
        setProgress(0)
      }
      reader.readAsDataURL(file)
    } catch (err) {
      sonnerToast.error("Local file extraction failed")
      setIsProcessing(false)
    }
  }

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      {/* Mode Selectors */}
      <div className="flex items-center justify-center gap-2">
        {(['scout', 'upload', 'url'] as const).map((type) => (
          <button
            key={type}
            onClick={() => setActiveType(type)}
            className={cn(
              "px-6 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all duration-500 font-fira border",
              activeType === type 
                ? "bg-primary/10 border-primary/20 text-primary shadow-[0_0_15px_rgba(59,130,246,0.15)] scale-105" 
                : "bg-muted/10 border-transparent text-muted-foreground/40 hover:bg-muted/30"
            )}
          >
            <span className="flex items-center gap-2">
              {type === 'scout' && <Globe className="w-3.5 h-3.5" />}
              {type === 'upload' && <Upload className="w-3.5 h-3.5" />}
              {type === 'url' && <LinkIcon className="w-3.5 h-3.5" />}
              {type}
            </span>
          </button>
        ))}
      </div>

      <div className="relative group/hub">
        {/* Glow Effect */}
        <div className="absolute -inset-1 bg-gradient-to-r from-primary/10 via-indigo-500/10 to-discovery/10 blur-2xl opacity-0 group-focus-within/hub:opacity-100 transition-opacity duration-1000 pointer-events-none" />
        
        <div className="relative glass-premium rounded-[3rem] p-4 border-border/40 shadow-2xl backdrop-blur-3xl overflow-hidden">
          <AnimatePresence mode="wait">
            {activeType === 'scout' && (
              <motion.div
                key="scout"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.4 }}
              >
                <form onSubmit={handleSearchSubmit} className="flex items-center gap-4">
                  <div className="pl-6">
                    <Search className={cn("w-6 h-6 transition-colors duration-500", isSearching ? "text-primary animate-pulse" : "text-muted-foreground/30")} />
                  </div>
                  <Input 
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Scout ClinicalTrials, PubMed, or Global Registries..."
                    className="flex-1 bg-transparent border-none focus-visible:ring-0 text-lg font-bold placeholder:text-muted-foreground/20 h-16 transition-all font-fira"
                  />
                  <div className="flex items-center gap-3 pr-4">
                    <button
                      type="button"
                      onClick={() => setShowFilters(!showFilters)}
                      aria-label="Toggle scout filters"
                      aria-expanded={showFilters}
                      className={cn(
                        "p-3 rounded-2xl transition-all duration-500",
                        showFilters ? "bg-primary/10 text-primary" : "text-muted-foreground/20 hover:bg-muted"
                      )}
                    >
                      <Zap className={cn("w-5 h-5", showFilters && "fill-primary")} />
                    </button>
                    <Separator orientation="vertical" className="h-10 bg-border/20" />
                    <Button 
                      type="submit" 
                      disabled={isSearching || !query}
                      className="px-8 h-14 rounded-[1.5rem] bg-primary text-white font-black uppercase tracking-widest text-xs hover:shadow-primary/30 transition-all active:scale-95"
                    >
                      {isSearching ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <ArrowRight className="w-4 h-4 mr-2" />}
                      Scout
                    </Button>
                  </div>
                </form>

                {/* Scout Results within Hub */}
                <AnimatePresence>
                  {(isSearching || searchResults.length > 0) && (
                    <motion.div 
                      key="results"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="border-t border-border/10 mt-4 max-h-[400px] overflow-y-auto no-scrollbar space-y-3 py-4"
                    >
                       {isSearching && searchResults.length === 0 ? (
                         <div className="flex flex-col items-center justify-center py-12 gap-4">
                           <Loader2 className="w-8 h-8 text-primary animate-spin" />
                           <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/60 font-fira animate-pulse">Scouting Global Sources...</p>
                         </div>
                       ) : (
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
                                  <div className="w-10 h-10 rounded-xl bg-background border border-border flex items-center justify-center shrink-0 shadow-sm group-hover:scale-110 transition-transform">
                                    {f.type === 'clinical_trial' ? <Microscope className="w-5 h-5 text-indigo-500" /> : <Globe className="w-5 h-5 text-emerald-500" />}
                                  </div>
                                  <div>
                                    <div className="flex items-center gap-2 mb-0.5">
                                      <Badge variant="outline" className="bg-muted/10 text-[8px] font-black uppercase tracking-widest px-1.5 h-4 border-muted-foreground/20">
                                          {f.source || 'Medical MCP'}
                                      </Badge>
                                      {f.year && (
                                        <span className="text-[9px] font-bold text-muted-foreground/40">{f.year}</span>
                                      )}
                                    </div>
                                    <h5 className="text-sm font-bold tracking-tight text-foreground/90 line-clamp-1 group-hover:text-primary transition-colors">{f.title}</h5>
                                  </div>
                                </div>
                                <Button 
                                  size="sm" 
                                  onClick={() => handlePin(f)}
                                  disabled={isPinned(f) || pinningId === f.id}
                                  className={cn(
                                    "rounded-full transition-all h-9 px-4 font-fira text-[9px] font-black uppercase tracking-widest gap-2 shrink-0 border",
                                    isPinned(f) 
                                      ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500" 
                                      : "bg-primary/5 border-primary/20 text-primary hover:bg-primary hover:text-white"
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
                       )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}

            {activeType === 'url' && (
              <motion.div
                key="url"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.4 }}
              >
                <form onSubmit={handleUrlSubmit} className="flex items-center gap-4">
                  <div className="pl-6">
                    <LinkIcon className={cn("w-6 h-6 transition-colors duration-500", isProcessing ? "text-success animate-pulse" : "text-muted-foreground/30")} />
                  </div>
                  <Input 
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="Paste DOI, PubMed URL, or ClinicalTrial.gov link…"
                    className="flex-1 bg-transparent border-none focus-visible:ring-0 text-lg font-bold placeholder:text-muted-foreground/20 h-16 font-fira"
                  />
                  <div className="pr-4">
                    <Button 
                      type="submit" 
                      disabled={isProcessing || !url || !notebookId}
                      className="px-8 h-14 rounded-[1.5rem] bg-success text-white font-black uppercase tracking-widest text-xs hover:bg-emerald-600 transition-all active:scale-95"
                    >
                      {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
                      Ingest
                    </Button>
                  </div>
                </form>
              </motion.div>
            )}

            {activeType === 'upload' && (
              <motion.div
                key="upload"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex items-center justify-center p-8 border-2 border-dashed border-border/40 rounded-[2rem] hover:border-success/30 hover:bg-success/5 transition-all cursor-pointer group/upload"
                onClick={() => fileInputRef.current?.click()}
              >
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
                    accept=".pdf,.docx,.txt"
                  />
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center group-hover/upload:bg-success/10 transition-colors">
                      <FileUp className="w-6 h-6 text-muted-foreground/40 group-hover/upload:text-success" />
                    </div>
                    <div className="text-center">
                      <p className="text-[11px] font-black uppercase tracking-widest text-foreground group-hover/upload:text-success transition-colors font-fira">Drop Clinical Protocols</p>
                      <p className="text-[9px] font-bold text-muted-foreground/40 uppercase tracking-tight">PDF, DOCX up to 50MB</p>
                    </div>
                  </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Progress / Status Bar */}
          {isProcessing && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-muted/20">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                className="h-full bg-success shadow-[0_0_10px_rgba(16,185,129,0.5)]"
              />
            </div>
          )}
        </div>

        {/* Filters Panel */}
        <AnimatePresence>
          {showFilters && activeType === 'scout' && (
             <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="mt-4 glass-premium rounded-[1.5rem] border-border/40 p-6 overflow-hidden"
             >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                   <div className="space-y-4">
                      <h4 className="text-[9px] font-black uppercase tracking-[0.2em] text-primary/60 flex items-center gap-2">
                        <Activity className="w-3 h-3" /> Evidence Grade
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {['all', 'meta-analysis', 'clinical-trial'].map(f => (
                          <button
                            key={f}
                            onClick={() => setEvidenceLevel(f)}
                            className={cn(
                              "px-3 py-1.5 rounded-lg text-[8px] font-black uppercase tracking-widest transition-all",
                              evidenceLevel === f ? "bg-primary text-white" : "bg-muted/50 text-muted-foreground/40 hover:bg-muted"
                            )}
                          >
                            {f.replace('-', ' ')}
                          </button>
                        ))}
                      </div>
                   </div>

                   <div className="space-y-4 border-l border-border/10 pl-8">
                      <h4 className="text-[9px] font-black uppercase tracking-[0.2em] text-rose-500/60 flex items-center gap-2">
                        <Microscope className="w-3 h-3" /> Population
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {['human', 'animal', 'in-vitro'].map(f => (
                          <button
                            key={f}
                            onClick={() => setPopulation(f)}
                            className={cn(
                              "px-3 py-1.5 rounded-lg text-[8px] font-black uppercase tracking-widest transition-all",
                              population === f ? "bg-rose-500 text-white" : "bg-muted/50 text-muted-foreground/40 hover:bg-muted"
                            )}
                          >
                            {f}
                          </button>
                        ))}
                      </div>
                   </div>

                   <div className="space-y-4 border-l border-border/10 pl-8">
                      <h4 className="text-[9px] font-black uppercase tracking-[0.2em] text-success/60 flex items-center gap-2">
                        <Calendar className="w-3 h-3" /> Time Horizon
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {['2024', 'recent', 'all'].map(f => (
                          <button
                            key={f}
                            onClick={() => setTimeHorizon(f)}
                            className={cn(
                              "px-3 py-1.5 rounded-lg text-[8px] font-black uppercase tracking-widest transition-all",
                              timeHorizon === f ? "bg-success text-white" : "bg-muted/50 text-muted-foreground/40 hover:bg-muted"
                            )}
                          >
                            {f === 'recent' ? 'Last 12mo' : f}
                          </button>
                        ))}
                      </div>
                   </div>
                </div>
             </motion.div>
          )}
        </AnimatePresence>
      </div>

      {!notebookId && activeType !== 'scout' && (
        <p className="text-center text-[10px] font-bold text-warning/80 animate-pulse font-fira uppercase tracking-widest">
           Warning: Select a workspace to persist ingested evidence
        </p>
      )}
    </div>
  )
}
