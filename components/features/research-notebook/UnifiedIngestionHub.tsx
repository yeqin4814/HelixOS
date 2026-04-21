"use client"

import { useState, useRef } from "react"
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
  ShieldCheck,
  Zap,
  Activity,
  Microscope,
  Calendar,
  ChevronDown,
  X,
  Settings,
  Rocket
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/atomic/button"
import { ScoutSidepanel } from "./ScoutSidepanel"
import { Input } from "@/components/atomic/input"
import { Badge } from "@/components/atomic/badge"
import { Separator } from "@/components/atomic/separator"
import { Progress } from "@/components/atomic/progress"
import { useFeedback } from "@/lib/hooks/use-feedback"
import { InlineStatus } from "@/components/atomic/inline-status"
import { ingestFileAction, ingestUrlAction } from "@/lib/actions/research/ingestion-actions"
import { orchestrateDiscoverySearch } from "@/lib/actions/research/discover-agent-actions"
import { DiscoverySearchResults, MeshTerm } from "@/types/research"
import { DiscoveryGrid } from "./DiscoveryGrid"
import { MeshTermSelector } from "./filters/MeshTermSelector"

interface UnifiedIngestionHubProps {
  notebookId: string | undefined
  onSearch: (query: string, strategy?: any, filters?: any) => void
  isSearching: boolean
  onIngestionComplete?: () => void
}

type IngestionType = 'scout' | 'upload' | 'url' | 'search'

export function UnifiedIngestionHub({ 
  notebookId, 
  onSearch, 
  isSearching,
  onIngestionComplete 
}: UnifiedIngestionHubProps) {
  const [activeType, setActiveType] = useState<IngestionType>('scout')
  const [query, setQuery] = useState("")
  const [url, setUrl] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [showFilters, setShowFilters] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [isPerformingSearch, setIsPerformingSearch] = useState(false)
  const [searchResults, setSearchResults] = useState<DiscoverySearchResults | null>(null)
  const [showAdvancedSearch, setShowAdvancedSearch] = useState(false)
  const [isScoutPanelOpen, setIsScoutPanelOpen] = useState(false)
  const [meshTerms, setMeshTerms] = useState<MeshTerm[]>([])
  const [meshLogic, setMeshLogic] = useState<'AND' | 'OR'>('AND')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const feedback = useFeedback()

  // Scout Filters (from ResearchScouter)
  const [activeStrategy, setActiveStrategy] = useState("helix-weighted")
  const [evidenceLevel, setEvidenceLevel] = useState("all")
  const [population, setPopulation] = useState("human")
  const [timeHorizon, setTimeHorizon] = useState("all")

  const strategies = [
    { id: 'helix-weighted', label: 'Helix Weighted', icon: <Sparkles className="w-3 h-3" /> },
    { id: 'impact-factor', label: 'Impact Factor', icon: <Zap className="w-3 h-3" /> },
    { id: 'clinical-first', label: 'Clinical First', icon: <ShieldCheck className="w-3 h-3" /> }
  ]

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return
    onSearch(query, activeStrategy, { evidenceLevel, population, timeHorizon })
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
        feedback.setSuccess("URL ingested into notebook context")
        setUrl("")
        onIngestionComplete?.()
      } else {
        feedback.setError(res.error || "Failed to ingest URL")
      }
    } catch (err) {
      feedback.setError("Direct ingestion failure")
    } finally {
      setTimeout(() => {
        setIsProcessing(false)
        setProgress(0)
      }, 500)
    }
  }

  const handleFile = async (file: File) => {
    if (!notebookId) {
      feedback.setError("Initialize a notebook first")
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
          feedback.setSuccess(`Integrated ${file.name}`)
          onIngestionComplete?.()
        } else {
          feedback.setError(res.error || "Extraction failed")
        }
        setIsProcessing(false)
        setProgress(0)
      }
      reader.readAsDataURL(file)
    } catch (err) {
      feedback.setError("Local file extraction failed")
      setIsProcessing(false)
    }
  }

  const handleDiscoverySearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!searchQuery.trim()) return
    
    setIsPerformingSearch(true)
    try {
      const results = await orchestrateDiscoverySearch(searchQuery, {
        meshTerms: meshTerms.length > 0 ? meshTerms : undefined,
        meshLogic: meshTerms.length > 0 ? meshLogic : undefined
      })
      setSearchResults(results)
      feedback.setSuccess(`Found ${results.totalResults} results across sources`)
    } catch (err) {
      feedback.setError("Search failed. Please try again.")
      setSearchResults(null)
    } finally {
      setIsPerformingSearch(false)
    }
  }

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      <InlineStatus feedback={feedback.feedback} />
      {/* Mode Selectors */}
      <div className="flex items-center justify-center gap-2">
        {(['scout', 'upload', 'url', 'search'] as const).map((type) => (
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
              {type === 'search' && <Search className="w-3.5 h-3.5" />}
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
                    placeholder="Search clinical registries, pathways, or research nodes…"
                    className="flex-1 bg-transparent border-none focus-visible:ring-0 text-lg font-bold placeholder:text-muted-foreground/20 h-16 transition-all font-fira"
                    data-testid="scout-search-input"
                  />
                  <div className="flex items-center gap-3 pr-4">
                    <button
                      type="button"
                      onClick={() => setShowFilters(!showFilters)}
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
                      data-testid="scout-submit-button"
                    >
                      {isSearching ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <ArrowRight className="w-4 h-4 mr-2" />}
                      Scout
                    </Button>
                    <Separator orientation="vertical" className="h-10 bg-border/20" />
                    <Button 
                      type="button"
                      onClick={() => setIsScoutPanelOpen(true)}
                      className="px-8 h-14 rounded-[1.5rem] bg-foreground text-background font-black uppercase tracking-widest text-[9px] hover:scale-105 active:scale-95 transition-all shadow-premium whitespace-nowrap"
                    >
                      <Rocket className="w-4 h-4 mr-2 text-primary animate-pulse" />
                      Deep Scout
                    </Button>
                  </div>
                </form>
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
                    placeholder={notebookId ? "Paste DOI, PubMed URL, or ClinicalTrial.gov link…" : "Initialize workspace to enable URL ingestion…"}
                    disabled={!notebookId}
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
                className={cn(
                  "flex items-center justify-center p-8 border-2 border-dashed border-border/40 rounded-[2rem] transition-all cursor-pointer group/upload",
                  notebookId ? "hover:border-success/30 hover:bg-success/5" : "opacity-50 cursor-not-allowed"
                )}
                onClick={() => notebookId && fileInputRef.current?.click()}
              >
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
                    accept=".pdf,.docx,.txt"
                  />
                  <div className="flex flex-col items-center gap-3">
                    <div className={cn(
                      "w-12 h-12 rounded-2xl bg-muted flex items-center justify-center transition-colors",
                      notebookId && "group-hover/upload:bg-success/10"
                    )}>
                      <FileUp className={cn(
                        "w-6 h-6 text-muted-foreground/40",
                        notebookId && "group-hover/upload:text-success"
                      )} />
                    </div>
                    <div className="text-center">
                      <p className="text-[11px] font-black uppercase tracking-widest text-foreground font-fira">
                        {notebookId ? "Drop Clinical Protocols" : "Workspace Required"}
                      </p>
                      <p className="text-[9px] font-bold text-muted-foreground/40 uppercase tracking-tight">
                        {notebookId ? "PDF, DOCX up to 50MB" : "Initialize a notebook to enable uploads"}
                      </p>
                    </div>
                  </div>
              </motion.div>
            )}

            {activeType === 'search' && (
              <motion.div
                key="search"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.4 }}
                className="space-y-4"
              >
                <form onSubmit={handleDiscoverySearch} className="space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="pt-2 pl-2">
                      <Search className={cn("w-6 h-6 transition-colors duration-500", isPerformingSearch ? "text-primary animate-pulse" : "text-muted-foreground/30")} />
                    </div>
                    <textarea
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="What are the latest RCTs on diabetes management in adults?"
                      className="flex-1 bg-transparent border border-border/20 rounded-2xl focus-visible:ring-2 focus-visible:ring-primary text-base font-medium placeholder:text-muted-foreground/30 p-4 min-h-[120px] resize-none focus-visible:border-primary transition-colors"
                    />
                  </div>

                  {/* Advanced Search Toggle */}
                  <div className="flex items-center gap-2 px-4">
                    <button
                      type="button"
                      onClick={() => setShowAdvancedSearch(!showAdvancedSearch)}
                      className={cn(
                        "flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-widest transition-all",
                        showAdvancedSearch
                          ? "bg-primary/10 text-primary"
                          : "text-muted-foreground/50 hover:bg-muted/30"
                      )}
                    >
                      <Settings className="w-4 h-4" />
                      Advanced Search
                    </button>
                  </div>

                  {/* Advanced Search Options */}
                  {showAdvancedSearch && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="bg-muted/20 border border-border/20 rounded-2xl p-4 space-y-3"
                    >
                      <div>
                        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60 mb-3">
                          MeSH Term Filters
                        </p>
                        <MeshTermSelector
                          selectedTerms={meshTerms}
                          onTermsChange={setMeshTerms}
                          logic={meshLogic}
                          onLogicChange={setMeshLogic}
                        />
                      </div>
                    </motion.div>
                  )}

                  <div className="flex justify-end">
                    <Button 
                      type="submit" 
                      disabled={isPerformingSearch || !searchQuery.trim()}
                      className="px-8 h-12 rounded-[1.5rem] bg-primary text-white font-black uppercase tracking-widest text-xs hover:shadow-primary/30 transition-all active:scale-95"
                    >
                      {isPerformingSearch ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Search className="w-4 h-4 mr-2" />}
                      {isPerformingSearch ? 'Searching...' : 'Search across sources'}
                    </Button>
                  </div>
                </form>

                {/* Search Results Summary */}
                {searchResults && (
                  <div className="mt-6 space-y-4">
                    <div className="bg-primary/5 border border-primary/10 rounded-2xl p-4">
                      <p className="text-xs font-black uppercase tracking-widest text-foreground/60">
                        Results: <span className="text-primary">PubMed: {searchResults.pubmed.length}</span> | <span className="text-primary">ClinicalTrials: {searchResults.clinicalTrials.length}</span> | <span className="text-primary">Cochrane: {searchResults.cochrane.length}</span>
                      </p>
                      <p className="text-[10px] text-muted-foreground/50 mt-2">
                        Searched in {searchResults.searchTime}ms
                      </p>
                    </div>

                    {/* Results Grid */}
                    {searchResults.totalResults > 0 && (
                      <div className="mt-6">
                        <DiscoveryGrid
                          results={[
                            ...searchResults.pubmed.map(r => ({
                              id: r.pmid,
                              type: 'publication' as const,
                              title: r.title,
                              authors: r.authors.join(', '),
                              source: r.journal,
                              year: r.publicationYear,
                              relevance: 0.8,
                              findings: r.abstract,
                              entities: [],
                              url: r.url,
                            })),
                            ...searchResults.clinicalTrials.map(r => ({
                              id: r.nctId,
                              type: 'clinical_trial' as const,
                              title: r.title,
                              source: 'ClinicalTrials.gov',
                              year: new Date(r.startDate).getFullYear(),
                              relevance: 0.75,
                              findings: `${r.studyType} - ${r.status}`,
                              entities: r.conditions,
                              url: r.url,
                              nctId: r.nctId,
                              status: r.status,
                            })),
                            ...searchResults.cochrane.map(r => ({
                              id: r.cochID,
                              type: 'publication' as const,
                              title: r.title,
                              authors: r.authors.join(', '),
                              source: 'Cochrane',
                              year: r.publicationYear,
                              relevance: 0.85,
                              findings: r.abstract,
                              entities: r.outcomes,
                              url: r.url,
                            })),
                          ]}
                          selectedIds={[]}
                          onToggleSelection={() => {}}
                          onBulkCollect={() => {}}
                          isSearching={false}
                          onFeedback={() => {}}
                          onCollect={async () => {}}
                          notebooks={[]}
                          onNewNotebook={() => {}}
                          onFindingSelect={() => {}}
                          compactView={true}
                        />
                      </div>
                    )}
                  </div>
                )}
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
      <ScoutSidepanel 
        isOpen={isScoutPanelOpen} 
        onClose={() => setIsScoutPanelOpen(false)} 
      />
    </div>
  )
}

function Plus(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </svg>
  )
}
