"use client"

import { useState } from "react"
import { useProtocolStore } from "@/lib/stores/protocol-store"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Search, FlaskConical, Globe, BookOpen, Link as LinkIcon, Check, Plus, ExternalLink, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"

interface SearchResult {
  id: string
  title: string
  source: string
  url: string
  relevance: number
  snippet: string
  type: 'internal' | 'external'
}

export default function ResearchDiscovery() {
  const { activeProtocol, addGroundingLink, removeGroundingLink } = useProtocolStore()
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<SearchResult[]>([])
  const [isSearching, setIsSearching] = useState(false)

  const handleSearch = () => {
    setIsSearching(true)
    // Mock search logic
    setTimeout(() => {
      setResults([
        {
          id: '1',
          title: 'SGLT2 inhibitors and cardiovascular outcomes in patients with Type 2 Diabetes: A Real-World Meta-analysis',
          source: 'PubMed',
          url: 'https://pubmed.ncbi.nlm.nih.gov/123456',
          relevance: 0.98,
          snippet: 'This study analyzes 1.2M patient records to evaluate the effectiveness of SGLT2 inhibitors in reducing cardiovascular mortality...',
          type: 'external'
        },
        {
          id: '2',
          title: 'Internal Feasibility Report: Diabetes Cohort 2024',
          source: 'Helix Bio-Graph',
          url: 'https://helix.os/reports/diabetes-2024',
          relevance: 0.92,
          snippet: 'Baseline characteristics of T2D patients within the preferred provider network, showing aligned HbA1c distributions...',
          type: 'internal'
        },
        {
          id: '3',
          title: 'Cochrane Review: Metformin vs SGLT2 for First-line Therapy',
          source: 'Cochrane Library',
          url: 'https://cochranelibrary.com/cd00123',
          relevance: 0.85,
          snippet: 'Systematic review of randomized controlled trials comparing metformin and SGLT2 inhibitors for glucose lowering...',
          type: 'external'
        }
      ])
      setIsSearching(false)
    }, 800)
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
                 <p className="text-[11px] font-bold text-indigo-600/60 uppercase tracking-widest">Agentic Suggestion</p>
                 <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed italic">
                    "I recommend searching for 'HbA1c reduction targets' in the Helix Bio-Graph to strengthen the outcome validity for your current intervention."
                 </p>
                 <Button variant="outline" size="sm" className="w-full text-xs font-bold rounded-lg mt-2">
                    Execute Recommended Search
                 </Button>
               </div>
            </CardContent>
          </Card>

          <div className="space-y-3">
             <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-1">Knowledge Sources</h3>
             <div className="grid gap-2">
                {['Helix Bio-Graph', 'PubMed Central', 'Cochrane Library', 'ClinicalTrials.gov'].map(source => (
                  <div key={source} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{source}</span>
                    <div className="h-2 w-2 rounded-full bg-emerald-500 shadow-sm" />
                  </div>
                ))}
             </div>
          </div>
        </div>
      </div>
    </div>
  )
}
