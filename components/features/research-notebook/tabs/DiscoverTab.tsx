"use client"

import { useState, useCallback, useEffect } from "react"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { UnifiedIngestionHub } from "../UnifiedIngestionHub"
import { SourceSpecificDiscoveryGrid } from "../SourceSpecificDiscoveryGrid"
import { useFoundry, useDiscovery } from "@/lib/hooks/research/use-foundry"
import { orchestrateDiscoverySearch } from "@/lib/actions/research/discover-agent-actions"
import { DiscoverySearchResults, FindingCard } from "@/types/research"
import { useFeedback } from "@/lib/hooks/use-feedback"
import { InlineStatus } from "@/components/atomic/inline-status"
import { FileStack, Plus, Zap, Search, Database } from "lucide-react"
import { ErrorBoundary } from "../ErrorBoundary"
import { Button } from "@/components/atomic/button"
import { ScoutSidepanel } from "../ScoutSidepanel"
import { 
  EmptyState, 
  LoadingState, 
  ErrorState, 
  NoResultsState, 
  PartialResultsWarning 
} from "../fallback/DiscoveryStates"

interface DiscoverTabProps {
  notebookId?: string
  onNewNotebook?: () => void
}

export function DiscoverTab({ notebookId, onNewNotebook }: DiscoverTabProps) {
  const router = useRouter()
  const feedback = useFeedback()
  
  const { 
    foundryResults, 
    isLoading: isFoundryLoading, 
    fetchFoundryResults, 
    promoteFinding,
    isPending: isPromoting
  } = useFoundry(notebookId)

  const {
    searchResults,
    setSearchResults,
    isLoading: isSearching,
    setIsLoading,
    addResultToNotebook,
    isPending: isAdding
  } = useDiscovery()

  const [discoveryMode, setDiscoveryMode] = useState<'search' | 'foundry'>('search')
  const [error, setError] = useState<string | null>(null)
  const [isScoutPanelOpen, setIsScoutPanelOpen] = useState(false)
  const [lastSearch, setLastSearch] = useState<{
    query: string;
    strategy?: any;
    filters?: any;
  } | null>(null)

  const toggleMode = (mode: 'search' | 'foundry') => {
    setDiscoveryMode(mode)
    if (mode === 'foundry' && !foundryResults) {
      fetchFoundryResults()
    }
  }

  const handleSearch = useCallback(async (
    query: string, 
    strategy?: 'weighted' | 'clinical' | 'evidence' | 'standard',
    filters?: { evidenceLevel?: string; population?: string; timeHorizon?: string }
  ) => {
    if (!query.trim()) return

    try {
      setIsLoading(true)
      setError(null)
      setLastSearch({ query, strategy, filters })
      
      const results = await orchestrateDiscoverySearch(query, {
        strategy: strategy || 'standard',
        filters: filters
      })
      
      setSearchResults(results)
      
      if (results.failedSources && results.failedSources.length > 0) {
        feedback.setError(
          `Search completed with partial results. ${results.failedSources.join(', ')} temporarily unavailable.`
        )
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Search failed. Please try again.'
      setError(errorMessage)
      setSearchResults(null)
      feedback.setError(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }, [setIsLoading, setSearchResults, feedback])

  const handleAddToNotebook = useCallback(
    async (documentId: string, source: string, targetNotebookId?: string) => {
      if (!targetNotebookId) {
        feedback.setError('Please select a notebook first')
        return
      }

      const result = await addResultToNotebook(documentId, source, targetNotebookId)
      if (result.success) {
        feedback.setSuccess(`Added to notebook`)
        router.refresh()
      } else {
        feedback.setError(result.error || 'Failed to add to notebook')
      }
    },
    [router, feedback, addResultToNotebook]
  )

  const handlePromote = useCallback(
    async (documentId: string, source: string) => {
      const result = await promoteFinding(documentId)
      if (result.success) {
        feedback.setSuccess('Added to Personal Vault')
        router.refresh()
      } else {
        feedback.setError(result.error || 'Failed to promote finding')
      }
    },
    [router, feedback, promoteFinding]
  )

  const isLoading = isSearching || isFoundryLoading
  const handleRetry = useCallback(() => {
    if (lastSearch) {
      handleSearch(lastSearch.query, lastSearch.strategy, lastSearch.filters)
    }
  }, [lastSearch, handleSearch])

  return (
    <ErrorBoundary>
      <div className="flex-1 flex flex-col h-full bg-background">
        <InlineStatus feedback={feedback.feedback} />
        {/* Unified Hub — prominent and versatile */}
        <div className="border-b border-border bg-background/60 backdrop-blur-xl px-8 py-10">
          <UnifiedIngestionHub 
            notebookId={notebookId}
            onSearch={handleSearch}
            isSearching={isLoading}
            onIngestionComplete={() => {
              // Refresh foundry results if they exist
              if (discoveryMode === 'foundry') fetchFoundryResults()
            }}
            onOpenScout={() => setIsScoutPanelOpen(true)}
          />
        </div>

        {/* Mode Toggle Bar */}
        <div className="px-8 pt-6 border-b border-border/40 bg-background/40">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex gap-2 bg-muted/30 p-1 rounded-xl border border-border/40">
              <button
                onClick={() => toggleMode('search')}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all",
                  discoveryMode === 'search' 
                    ? "bg-background text-primary shadow-sm" 
                    : "text-muted-foreground hover:bg-background/40"
                )}
              >
                <Search className="w-3.5 h-3.5" />
                ACTIVE DISCOVERY
              </button>
              <button
                onClick={() => toggleMode('foundry')}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all",
                  discoveryMode === 'foundry' 
                    ? "bg-primary text-white shadow-[0_0_15px_-3px_rgba(var(--primary-rgb),0.4)]" 
                    : "text-muted-foreground hover:bg-background/40"
                )}
              >
                <Zap className="w-3.5 h-3.5" />
                AGENT FOUNDRY
                {foundryResults && foundryResults.totalResults > 0 && (
                  <span className="bg-white/20 px-1.5 py-0.5 rounded-md text-[10px] ml-1">
                    {foundryResults.totalResults}
                  </span>
                )}
              </button>
            </div>
            
            {discoveryMode === 'foundry' && (
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1.5 text-[10px] font-bold text-primary/60 uppercase tracking-widest">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                  </span>
                  Foundry Mesh Polling Active
                </span>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={fetchFoundryResults}
                  className="h-8 text-[10px] uppercase tracking-tighter"
                  disabled={isLoading}
                >
                  Force Refresh
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Results area */}
        <div className="flex-1 overflow-auto px-8 py-8">
          <div className="max-w-7xl mx-auto">
            {/* Error state */}
            {error && (
              <ErrorState error={error} onRetry={handleRetry} />
            )}

            {/* Loading state */}
            {isLoading && (
              <LoadingState />
            )}

            {/* Ready to Search state */}
            {notebookId && !error && !isLoading && !searchResults && (
              <EmptyState />
            )}

            {/* Notebook required state */}
            {!notebookId && !error && !isLoading && !searchResults && (
              <div className="relative group overflow-hidden rounded-3xl border border-white/20 bg-white/5 backdrop-blur-2xl p-12 text-center flex flex-col items-center gap-6 transition-all duration-700 hover:shadow-[0_0_50px_-12px_rgba(var(--primary-rgb),0.3)]">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                
                <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center relative z-10 group-hover:scale-110 group-hover:rotate-3 transition-all duration-700 ease-out">
                  <div className="absolute inset-0 bg-primary/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                  <FileStack className="w-10 h-10 text-primary relative z-10" />
                </div>
                
                <div className="space-y-3 relative z-10">
                  <h3 className="text-2xl font-black uppercase tracking-[0.3em] text-primary/80 font-fira">
                    Workspace Inactive
                  </h3>
                  <p className="text-muted-foreground/60 max-w-sm text-sm leading-relaxed">
                    Initialize a Blackwell-optimized notebook to orchestrate your discovery agents and persist ingested evidence.
                  </p>
                </div>

                <Button 
                  onClick={() => onNewNotebook?.()}
                  className="relative z-10 px-8 h-12 rounded-2xl bg-primary text-white font-black uppercase tracking-widest text-xs hover:shadow-primary/30 transition-all active:scale-95 group"
                  data-testid="empty-state-create-notebook"
                >
                  <Plus className="w-4 h-4 mr-2 group-hover:rotate-90 transition-transform duration-500" />
                  Initialize Workspace
                </Button>

                <div className="h-px w-24 bg-gradient-to-r from-transparent via-primary/30 to-transparent my-2" />
                
                <div className="flex gap-4 items-center relative z-10">
                  <div className="flex -space-x-2">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="w-8 h-8 rounded-full bg-primary/10 border-2 border-background flex items-center justify-center">
                        <div className="w-1 h-1 rounded-full bg-primary/40 animate-pulse" style={{ animationDelay: `${i * 200}ms` }} />
                      </div>
                    ))}
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary/40 leading-none">
                    Discovery Mesh Ready
                  </span>
                </div>
              </div>
            )}

            {/* Show empty state when no results (after search) */}
            {!isLoading && !error && searchResults && searchResults.totalResults === 0 && (
              <NoResultsState query={lastSearch?.query || ''} />
            )}

            {/* Show partial results warning if some sources failed */}
            {!isLoading && !error && searchResults && searchResults.failedSources && searchResults.failedSources.length > 0 && (
              <PartialResultsWarning failedSources={searchResults.failedSources} />
            )}

            {/* Results grid */}
            {!isLoading && !error && (
              discoveryMode === 'search' ? (
                searchResults && searchResults.totalResults > 0 ? (
                  <SourceSpecificDiscoveryGrid
                    results={searchResults}
                    onAddToNotebook={handleAddToNotebook}
                  />
                ) : null
              ) : (
                foundryResults && foundryResults.totalResults > 0 ? (
                  <SourceSpecificDiscoveryGrid
                    results={foundryResults}
                    vault="foundry"
                    onAddToNotebook={handleAddToNotebook}
                    onPromote={handlePromote}
                  />
                ) : (
                  <div className="py-20 text-center space-y-6">
                    <div className="w-16 h-16 rounded-3xl bg-primary/5 flex items-center justify-center mx-auto border border-primary/10">
                      <Zap className="w-8 h-8 text-primary/40" />
                    </div>
                    <div className="space-y-2">
                      <h4 className="text-xl font-bold text-foreground/80 uppercase tracking-widest">Foundry Empty</h4>
                      <p className="text-muted-foreground max-w-sm mx-auto text-sm">
                        The agentic mesh is currently scanning clinical registries based on your mission brief. New evidence will appear here automatically.
                      </p>
                    </div>
                  </div>
                )
              )
            )}
          </div>
        </div>
      </div>
      <ScoutSidepanel 
        isOpen={isScoutPanelOpen} 
        onClose={() => setIsScoutPanelOpen(false)} 
        notebookId={notebookId}
      />
    </ErrorBoundary>
  )
}
