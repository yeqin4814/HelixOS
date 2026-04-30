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

export function ScoutMode({ notebookId, onNewNotebook }: DiscoverTabProps) {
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
          `Scout mission completed with partial results. ${results.failedSources.join(', ')} temporarily unavailable.`
        )
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Scout mission failed. Please try again.'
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
        feedback.setError('Please select a workspace first')
        return
      }

      const result = await addResultToNotebook(documentId, source, targetNotebookId)
      if (result.success) {
        feedback.setSuccess(`Staged to shelf`)
        router.refresh()
      } else {
        feedback.setError(result.error || 'Failed to stage source')
      }
    },
    [router, feedback, addResultToNotebook]
  )

  const handlePromote = useCallback(
    async (documentId: string, source: string) => {
      const result = await promoteFinding(documentId)
      if (result.success) {
        feedback.setSuccess('Added to Library')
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
      <div className="flex-1 flex flex-col h-full bg-white dark:bg-[#0B0E14]">
        <InlineStatus feedback={feedback.feedback} />
        
        {/* Unified Hub — modernized search header */}
        <div className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/30 dark:bg-[#0B0E14]/30 px-8 py-10">
          <div className="max-w-5xl mx-auto">
            <UnifiedIngestionHub 
              notebookId={notebookId}
              onSearch={handleSearch}
              isSearching={isLoading}
              onIngestionComplete={() => {
                if (discoveryMode === 'foundry') fetchFoundryResults()
              }}
              onOpenScout={() => setIsScoutPanelOpen(true)}
            />
          </div>
        </div>

        {/* Mode Toggle Bar */}
        <div className="px-8 h-14 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B0E14] flex items-center">
          <div className="max-w-7xl w-full mx-auto flex items-center justify-between">
            <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg">
              <button
                onClick={() => toggleMode('search')}
                className={cn(
                  "flex items-center gap-2 px-4 py-1.5 rounded-md text-xs font-bold transition-all",
                  discoveryMode === 'search' 
                    ? "bg-white dark:bg-slate-800 text-blue-600 shadow-sm border border-slate-200 dark:border-slate-700" 
                    : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-200"
                )}
              >
                <Search className="w-3.5 h-3.5" />
                ACTIVE SCOUT
              </button>
              <button
                onClick={() => toggleMode('foundry')}
                className={cn(
                  "flex items-center gap-2 px-4 py-1.5 rounded-md text-xs font-bold transition-all",
                  discoveryMode === 'foundry' 
                    ? "bg-blue-600 text-white shadow-sm" 
                    : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-200"
                )}
              >
                <Zap className="w-3.5 h-3.5" />
                FOUNDRY MESH
                {foundryResults && foundryResults.totalResults > 0 && (
                  <span className="bg-white/20 px-1.5 py-0.5 rounded text-[10px] ml-1">
                    {foundryResults.totalResults}
                  </span>
                )}
              </button>
            </div>
            
            {discoveryMode === 'foundry' && (
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                  </span>
                  Mesh Polling Active
                </span>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={fetchFoundryResults}
                  className="h-8 text-[10px] font-bold text-slate-400 hover:text-blue-600 uppercase tracking-wider"
                  disabled={isLoading}
                >
                  Refresh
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

            {/* Workspace required state */}
            {!notebookId && !error && !isLoading && !searchResults && (
              <div className="max-w-xl mx-auto mt-12 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-12 text-center flex flex-col items-center gap-6">
                <div className="w-16 h-16 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center">
                  <FileStack className="w-8 h-8 text-slate-300" />
                </div>
                
                <div className="space-y-2">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                    Workspace Inactive
                  </h3>
                  <p className="text-slate-500 max-w-sm text-sm leading-relaxed">
                    Initialize a workspace to orchestrate your scout agents and stage evidence to the shelf.
                  </p>
                </div>

                <Button 
                  onClick={() => onNewNotebook?.()}
                  className="px-6 h-10 rounded-lg bg-blue-600 text-white font-bold text-xs uppercase tracking-wider hover:bg-blue-700 transition-all"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Initialize Workspace
                </Button>
              </div>
            )}

            {/* Results Grid */}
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
                  <div className="py-20 text-center space-y-4">
                    <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-slate-900 flex items-center justify-center mx-auto border border-slate-200 dark:border-slate-800">
                      <Zap className="w-6 h-6 text-slate-300" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">Mesh Empty</h4>
                      <p className="text-slate-500 max-w-sm mx-auto text-sm">
                        The scout agents are scanning clinical registries. New evidence will appear here as it's discovered.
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
