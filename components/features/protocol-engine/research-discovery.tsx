"use client"

import { useState } from "react"
import { useProtocolStore } from "@/lib/stores/protocol-store"
import { Input } from "@/components/atomic/input"
import { Button } from "@/components/atomic/button"
import { Badge } from "@/components/atomic/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/atomic/card"
import { Search, FlaskConical, Globe, BookOpen, Link as LinkIcon, Check, Plus, ExternalLink, Sparkles, Loader2, AlertCircle, Clock, Filter, Save, Bot } from "lucide-react"
import { cn } from "@/lib/utils"

interface SearchResult {
  id: string
  title: string
  source: string
  url: string
  relevance: number
  snippet: string
  type: 'internal' | 'external'
  tier?: string
}

export default function ResearchDiscovery() {
  const { activeProtocol, addGroundingLink, removeGroundingLink } = useProtocolStore()
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<SearchResult[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [librarianReasoning, setLibrarianReasoning] = useState("")

  const handleSearch = async () => {
    if (!query.trim()) return
    setIsSearching(true)
    setIsAnalyzing(false)
    setLibrarianReasoning("")
    
    try {
      // Phase 1: FAST Search Results
      const searchResponse = await fetch('/api/protocol/discovery/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query })
      })
      
      if (!searchResponse.ok) throw new Error('Search failed')
      
      const searchData = await searchResponse.json()
      const initialResults = searchData.results || []
      setResults(initialResults)
      setIsSearching(false)

      // Phase 2: Librarian DEEP Analysis (Background)
      if (initialResults.length > 0) {
        setIsAnalyzing(true)
        const analyzeResponse = await fetch('/api/protocol/discovery/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query, results: initialResults })
        })

        if (analyzeResponse.ok) {
           const analyzeData = await analyzeResponse.json()
           if (analyzeData.rankedIds) {
              setResults(prev => {
                return prev.map(r => {
                  const rankIndex = analyzeData.rankedIds.indexOf(r.id);
                  return {
                    ...r,
                    relevance: rankIndex !== -1 ? 0.99 - (rankIndex * 0.05) : 0.70
                  };
                }).sort((a, b) => b.relevance - a.relevance);
              })
           }
           setLibrarianReasoning(analyzeData.reasoning || "")
        }
        setIsAnalyzing(false)
      }
    } catch (error) {
      console.error('Evidence search failed:', error)
      setIsSearching(false)
      setIsAnalyzing(false)
    }
  }

  const isGrounded = (url: string) => activeProtocol?.groundingLinks.includes(url)

  return (
    <div className="max-w-6xl mx-auto p-12 space-y-12">
      {/* Search Bar Section */}
      <div className="space-y-6">
        <div className="space-y-2">
          <h1 className="text-4xl font-black text-white uppercase tracking-tighter">Discovery Hub</h1>
          <p className="text-[11px] font-black text-muted-foreground/40 uppercase tracking-[0.3em] max-w-2xl">
            Sovereign Intelligence Bridge to PubMed, Cochrane, and Internal Bio-Graph Repositories
          </p>
        </div>
        
        <div className="flex gap-3 max-w-4xl relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 to-emerald-500/20 rounded-[2rem] blur opacity-25 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
          <div className="relative flex-1 flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-4 h-5 w-5 text-muted-foreground/40" />
              <Input 
                placeholder="Search High-Fidelity Clinical Records..." 
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-12 h-14 rounded-2xl bg-white/[0.03] border-white/5 focus-visible:ring-primary text-base font-medium tracking-tight shadow-inner"
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
            <Button 
              size="lg" 
              className="bg-primary hover:bg-primary/90 text-white rounded-2xl px-10 h-14 shadow-premium shadow-primary/20 font-black uppercase tracking-[0.2em] text-xs gap-3 group/btn"
              onClick={handleSearch}
              disabled={isSearching}
            >
              {isSearching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4 group-hover/btn:scale-110 transition-transform" />}
              {isSearching ? "Synthesizing..." : "Initiate Search"}
            </Button>
          </div>
        </div>
      </div>

      {/* Results Section */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
        <div className="lg:col-span-3 space-y-8">
          <div className="flex items-center justify-between border-b border-white/5 pb-4">
            <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground/60 flex items-center gap-3">
               <Globe className="h-3 w-3 text-primary" />
               {results.length > 0 ? `${results.length} Evidence Streams Identified` : 'Staged Discoveries'}
            </h2>
            {results.length > 0 && <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />}
          </div>

          {isSearching && (
            <div className="flex flex-col items-center justify-center py-24 gap-6">
              <div className="relative">
                <div className="h-20 w-20 rounded-full border-2 border-primary/10 animate-ping absolute" />
                <Loader2 className="size-10 text-primary animate-spin" />
              </div>
              <p className="text-[10px] font-black text-muted-foreground/40 uppercase tracking-[0.3em]">The Evidence Librarian is searching global registries...</p>
            </div>
          )}

          {isAnalyzing && (
            <div className="mb-8 flex items-center justify-center gap-4 p-4 bg-primary/5 border border-primary/10 rounded-2xl shadow-inner animate-pulse">
               <Loader2 className="size-4 text-primary animate-spin" />
               <p className="text-[9px] font-black text-primary uppercase tracking-[0.3em]">Librarian performing RAG-enhanced semantic ranking...</p>
            </div>
          )}

          {librarianReasoning && !isAnalyzing && !isSearching && (
            <div className="mb-10 p-8 rounded-3xl bg-white/[0.02] border border-white/5 shadow-premium relative overflow-hidden group/librarian">
              <div className="absolute top-0 right-0 p-8 opacity-5 group-hover/librarian:opacity-10 transition-opacity">
                <Sparkles className="w-40 h-40" />
              </div>
              <div className="flex gap-6 relative z-10">
                <div className="flex-shrink-0">
                  <div className="size-14 rounded-2xl bg-primary flex items-center justify-center shadow-premium ring-4 ring-primary/10">
                    <BookOpen className="size-6 text-white" />
                  </div>
                </div>
                <div className="space-y-4">
                  <h3 className="text-[10px] font-black text-primary uppercase tracking-[0.3em] flex items-center gap-2">
                    Librarian's Strategic Synthesis
                  </h3>
                  <p className="text-xl font-medium text-slate-100 leading-snug tracking-tight">
                    {librarianReasoning}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-6">
            {results.length > 0 ? (
              results.map((result) => (
                <Card key={result.id} className="bg-white/[0.02] border-white/5 overflow-hidden hover:bg-white/[0.04] transition-all group/card rounded-[2rem] shadow-lg">
                  <div className="p-8 flex gap-8">
                     <div className={cn(
                        "h-16 w-16 rounded-2xl flex items-center justify-center shrink-0 shadow-inner border border-white/5",
                        result.type === 'internal' ? "bg-primary/10 text-primary" : "bg-success/10 text-success"
                     )}>
                        {result.type === 'internal' ? <FlaskConical className="h-8 w-8" /> : <Globe className="h-8 w-8" />}
                     </div>
                     <div className="flex-1 space-y-4">
                        <div className="flex items-start justify-between gap-6">
                          <div className="space-y-1">
                            <h3 className="text-lg font-black text-white leading-tight uppercase tracking-tight group-hover/card:text-primary transition-colors">
                              {result.title}
                            </h3>
                            <div className="flex items-center gap-3">
                               <Badge variant="outline" className="px-2 py-0.5 rounded-lg border-white/10 font-black text-[9px] uppercase tracking-widest text-muted-foreground/60">
                                  {result.source}
                               </Badge>
                                {result.tier && (
                                  <Badge className="bg-warning/10 text-warning border-warning/20 px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-widest">
                                     {result.tier}
                                  </Badge>
                                )}
                                <div className="text-[10px] font-black text-primary/60 uppercase tracking-widest">
                                   {Math.round(result.relevance * 100)}% Identity Match
                                </div>
                            </div>
                          </div>
                        </div>
                        <p className="text-sm text-slate-400 leading-relaxed font-medium tracking-tight">
                          {result.snippet}
                        </p>
                        <div className="flex items-center gap-6 pt-2">
                          <a href={result.url} target="_blank" rel="noreferrer" className="text-[10px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2 hover:opacity-80 transition-opacity">
                             View Evidence Stream <ExternalLink className="h-3 w-3" />
                          </a>
                          <div className="h-4 w-px bg-white/5" />
                          <button 
                            className={cn(
                                "text-[10px] font-black uppercase tracking-[0.2em] flex items-center gap-2 transition-all group/btn",
                                isGrounded(result.url) 
                                    ? "text-success" 
                                    : "text-muted-foreground/60 hover:text-white"
                            )}
                            onClick={() => isGrounded(result.url) ? removeGroundingLink(result.url) : addGroundingLink(result.url)}
                          >
                             {isGrounded(result.url) ? (
                                <><Check className="h-4 w-4 bg-success/20 rounded p-0.5 group-hover/btn:scale-110 transition-transform" /> Grounded to Protocol</>
                             ) : (
                                <><Plus className="h-4 w-4 bg-white/5 rounded p-0.5 group-hover/btn:scale-110 transition-transform" /> Ground to Protocol</>
                             )}
                          </button>
                        </div>
                     </div>
                  </div>
                </Card>
              ))
            ) : (
                <div className="py-32 border-2 border-dashed border-white/5 rounded-[3rem] flex flex-col items-center justify-center text-center gap-6 bg-white/[0.01]">
                    <div className="h-20 w-20 rounded-3xl bg-white/[0.03] flex items-center justify-center shadow-inner">
                      <BookOpen className="h-10 w-10 text-muted-foreground/20" />
                    </div>
                    <div className="space-y-2">
                        <p className="text-sm font-black text-white uppercase tracking-[0.2em]">Record Matrix Empty</p>
                        <p className="text-[10px] text-muted-foreground/40 uppercase tracking-widest max-w-xs">Awaiting therapeutic area or drug class input for evidence extraction.</p>
                    </div>
                </div>
            )}
          </div>
        </div>

        {/* Filters/Aider Sidebar */}
        <div className="space-y-8">
          <div className="p-8 rounded-[2.5rem] bg-white/[0.02] border border-white/5 shadow-premium space-y-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-[4rem]" />
            <div className="space-y-3 relative z-10">
              <h3 className="text-[10px] font-black text-primary uppercase tracking-[0.3em] flex items-center gap-2">
                <Sparkles className="h-4 w-4" />
                Strategic Context
              </h3>
              <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/5 shadow-inner space-y-1">
                <p className="text-xs font-black text-white uppercase tracking-tight truncate">
                  {activeProtocol?.title || "No Active Protocol"}
                </p>
                <p className="text-[9px] font-black text-muted-foreground/40 uppercase tracking-widest">
                  {activeProtocol?.groundingLinks.length || 0} Grounding Links
                </p>
              </div>
            </div>
             
            <div className="space-y-4 relative z-10">
              <h3 className="text-[10px] font-black text-success uppercase tracking-[0.3em] flex items-center gap-2">
                <Bot className="h-4 w-4" />
                Librarian Insight
              </h3>
              <p className="text-[11px] text-slate-400 leading-relaxed font-medium tracking-tight">
                 "Standing by to initiate deep mapping of recruitment density across identified paper subsets. Shall I prioritize internal Bio-Graph synthesis?"
              </p>
              <Button size="sm" className="w-full h-11 text-[10px] font-black uppercase tracking-[0.2em] rounded-xl bg-white/[0.05] border border-white/5 hover:bg-white/[0.08] text-primary">
                 Nexus Dialogue
              </Button>
            </div>
          </div>

          <div className="space-y-4">
             <h3 className="text-[10px] font-black text-muted-foreground/30 uppercase tracking-[0.4em] pl-2">Node Connectivity</h3>
             <div className="space-y-2">
                {[
                  { name: 'PubMed Enterprise', status: 'Online', type: 'mcp' },
                  { name: 'MedicalMCP Protocol', status: 'Online', type: 'mcp' },
                  { name: 'Helix Bio-Graph Layer', status: 'Online', type: 'internal' },
                  { name: 'Cochrane Registry', status: 'Online', type: 'external' }
                ].map(source => (
                  <div key={source.name} className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-colors group">
                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest flex items-center gap-3">
                      <div className={cn(
                        "h-2 w-2 rounded-full shadow-sm",
                        source.status === 'Online' ? "bg-primary animate-pulse" : "bg-muted-foreground/20"
                      )} />
                      {source.name}
                    </span>
                    <Badge variant="ghost" className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/40 opacity-0 group-hover:opacity-100 transition-opacity">
                      {source.type}
                    </Badge>
                  </div>
                ))}
             </div>
          </div>
        </div>
      </div>
    </div>
  )
}
