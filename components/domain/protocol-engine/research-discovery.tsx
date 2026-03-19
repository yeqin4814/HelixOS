"use client"

import { useState } from "react"
import { useProtocolStore } from "@/lib/stores/protocol-store"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Search, FlaskConical, Globe, BookOpen, Link as LinkIcon, Check, Plus, ExternalLink, Sparkles, Loader2, AlertCircle, Clock, Filter, Save } from "lucide-react"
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
    <div className="max-w-6xl mx-auto p-8 space-y-8">
      {/* Search Bar Section */}
      <div className="space-y-4">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50">Discovery Hub</h1>
        <p className="text-slate-500 dark:text-slate-400 max-w-2xl">
          Retrieve evidence from the Bio-Graph and external clinical repositories to ground your protocol in existing knowledge.
        </p>
        
        <div className="flex gap-2 max-w-3xl">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
            <Input 
              placeholder="Search PubMed, Cochrane, or Internal Bio-Graph..." 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-10 h-12 rounded-xl border-slate-200 dark:border-slate-800 focus-visible:ring-indigo-500"
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>
          <Button 
            size="lg" 
            className="bg-indigo-600 hover:bg-indigo-700 rounded-xl px-8 h-12 shadow-lg shadow-indigo-600/20"
            onClick={handleSearch}
            disabled={isSearching}
          >
            {isSearching ? "Searching..." : "Search"}
          </Button>
        </div>
      </div>

      {/* Results Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-widest text-slate-500">
               {results.length > 0 ? `${results.length} Evidence Matches` : 'Recent Discoveries'}
            </h2>
          </div>
          {isSearching && (
            <div className="flex flex-col items-center justify-center py-12 gap-4">
              <Loader2 className="size-8 text-indigo-500 animate-spin" />
              <p className="text-sm text-slate-400">The Evidence Librarian is searching global registries...</p>
            </div>
          )}

          {isAnalyzing && (
            <div className="mb-6 flex items-center justify-center gap-3 p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl animate-pulse">
               <Loader2 className="size-4 text-indigo-500 animate-spin" />
               <p className="text-[11px] font-bold text-indigo-600 uppercase tracking-widest">The Librarian is ranking & selecting optimized evidence...</p>
            </div>
          )}

          {librarianReasoning && !isAnalyzing && !isSearching && (
            <Card className="mb-6 border-indigo-500/30 bg-indigo-500/5 backdrop-blur-sm overflow-hidden animate-in fade-in slide-in-from-top-4 duration-700">
              <div className="flex gap-4 p-5">
                <div className="flex-shrink-0">
                  <div className="size-10 rounded-full bg-indigo-600 flex items-center justify-center ring-4 ring-indigo-500/20">
                    <BookOpen className="size-5 text-white" />
                  </div>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-indigo-400 mb-1 flex items-center gap-2">
                    <Sparkles className="size-3" />
                    The Evidence Librarian's Selection
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed italic">
                    "{librarianReasoning}"
                  </p>
                </div>
              </div>
            </Card>
          )}

          <div className="space-y-4">
            {results.length > 0 ? (
              results.map((result) => (
                <Card key={result.id} className="border-slate-200 dark:border-slate-800 overflow-hidden hover:shadow-md transition-all group">
                  <div className="p-5 flex gap-4">
                     <div className={cn(
                        "h-12 w-12 rounded-xl flex items-center justify-center shrink-0",
                        result.type === 'internal' ? "bg-indigo-500/10 text-indigo-600" : "bg-emerald-500/10 text-emerald-600"
                     )}>
                        {result.type === 'internal' ? <FlaskConical className="h-6 w-6" /> : <Globe className="h-6 w-6" />}
                     </div>
                     <div className="flex-1 space-y-2">
                        <div className="flex items-center justify-between gap-4">
                          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 leading-tight">
                            {result.title}
                          </h3>
                          <div className="flex items-center gap-1.5 shrink-0">
                             <div className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                                {result.source}
                             </div>
                              {result.tier && (
                                <div className="bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded text-[10px] font-bold">
                                   {result.tier}
                                </div>
                              )}
                              <div className="bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded text-[10px] font-bold">
                                 {Math.round(result.relevance * 100)}% Match
                              </div>
                          </div>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-2xl">
                          {result.snippet}
                        </p>
                        <div className="flex items-center gap-4 pt-2">
                          <a href={result.url} target="_blank" rel="noreferrer" className="text-[11px] font-bold text-indigo-600 flex items-center gap-1 hover:underline">
                             View Source <ExternalLink className="h-3 w-3" />
                          </a>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className={cn(
                                "h-7 rounded-lg text-[11px] font-bold gap-1.5 transition-all",
                                isGrounded(result.url) 
                                    ? "bg-emerald-50 text-emerald-600 hover:bg-emerald-100 hover:text-emerald-700" 
                                    : "text-indigo-600 hover:bg-indigo-50"
                            )}
                            onClick={() => isGrounded(result.url) ? removeGroundingLink(result.url) : addGroundingLink(result.url)}
                          >
                             {isGrounded(result.url) ? (
                                <><Check className="h-3.5 w-3.5" /> Grounded</>
                             ) : (
                                <><Plus className="h-3.5 w-3.5" /> Ground to Protocol</>
                             )}
                          </Button>
                        </div>
                     </div>
                  </div>
                </Card>
              ))
            ) : (
                <div className="py-20 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col items-center justify-center text-center gap-4">
                    <BookOpen className="h-10 w-10 text-slate-300" />
                    <div className="space-y-1">
                        <p className="text-sm font-bold text-slate-600 dark:text-slate-400">No results yet</p>
                        <p className="text-xs text-slate-400">Search for therapeutic areas, drug classes, or mortality outcomes.</p>
                    </div>
                </div>
            )}
          </div>
        </div>

        {/* Filters/Aider Sidebar */}
        <div className="space-y-6">
          <Card className="border-indigo-500/20 bg-indigo-500/[0.02] overflow-hidden">
            <CardHeader className="pb-3 border-b border-indigo-500/10">
              <CardTitle className="text-sm font-bold flex items-center gap-2 text-indigo-700 dark:text-indigo-400">
                <Sparkles className="h-4 w-4" />
                Discovery Guide
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
               <div className="space-y-2">
                 <p className="text-[11px] font-bold text-indigo-600/60 uppercase tracking-widest">Active Context</p>
                 <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-indigo-100 dark:border-indigo-900/50">
                   <p className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate">
                     {activeProtocol?.title || "No Active Protocol"}
                   </p>
                   <p className="text-[10px] text-slate-500 mt-1">
                     Grounding status: {activeProtocol?.groundingLinks.length || 0} links established
                   </p>
                 </div>
               </div>
               
                <div className="space-y-2">
                  <p className="text-[11px] font-bold text-indigo-600/60 uppercase tracking-widest">Agentic Librarian</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                     "I've synthesized 12 papers from PubMed and cross-referenced 3 ongoing Phase III trials on ClinicalTrials.gov. Would you like to see the recruitment density map?"
                  </p>
                  <Button size="sm" className="w-full text-xs font-bold rounded-lg mt-2 bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm">
                     Ask Evidence Librarian
                  </Button>
                </div>
            </CardContent>
          </Card>

          <div className="space-y-3">
             <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-1 tracking-wider">Enterprise MCP Connectivity</h3>
             <div className="grid gap-2">
                {[
                  { name: 'PubMed Enterprise', status: 'Online', type: 'mcp' },
                  { name: 'ClinicalTrials.gov Enterprise', status: 'Online', type: 'mcp' },
                  { name: 'Helix Bio-Graph', status: 'Online', type: 'internal' },
                  { name: 'Cochrane Library', status: 'Online', type: 'external' }
                ].map(source => (
                  <div key={source.name} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                      {source.type === 'mcp' && <div className="h-1.5 w-1.5 rounded-full bg-indigo-500" />}
                      {source.name}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{source.status}</span>
                      <div className="h-2 w-2 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/20" />
                    </div>
                  </div>
                ))}
             </div>
          </div>
        </div>
      </div>
    </div>
  )
}
