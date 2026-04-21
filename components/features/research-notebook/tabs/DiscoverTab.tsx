"use client"

import { useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { UnifiedIngestionHub } from "../UnifiedIngestionHub"
import { SourceSpecificDiscoveryGrid } from "../SourceSpecificDiscoveryGrid"
import { orchestrateDiscoverySearch } from "@/lib/actions/research/discover-agent-actions"
import { addDiscoveryResultToNotebook } from "@/lib/actions/research/notebook-actions"
import { DiscoverySearchResults } from "@/types/research"
import { useFeedback } from "@/lib/hooks/use-feedback"
import { InlineStatus } from "@/components/atomic/inline-status"
import { FileStack, Plus } from "lucide-react"
import { ErrorBoundary } from "../ErrorBoundary"
import { Button } from "@/components/atomic/button"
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
  const [searchResults, setSearchResults] = useState<DiscoverySearchResults | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastSearch, setLastSearch] = useState<{
    query: string;
    strategy?: any;
    filters?: any;
  } | null>(null)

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
      
      // Show partial failure warning if some sources failed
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
  }, [])

  const handleAddToNotebook = useCallback(
    (documentId: string, source: string, targetNotebookId?: string) => {
      console.log('[DISCOVER_TAB] Add to notebook clicked', { documentId, source, targetNotebookId })
      if (!targetNotebookId) {
        console.log('[DISCOVER_TAB] No notebook selected')
        feedback.setError('Please select a notebook first')
        return
      }

      // Fire and forget - handle async operation without blocking
      addDiscoveryResultToNotebook(documentId, source as 'pubmed' | 'clinical-trials' | 'cochrane', targetNotebookId)
        .then((result) => {
          console.log('[DISCOVER_TAB] Add result:', result)
          if (result.success) {
            feedback.setSuccess(`Added to notebook`)
            router.refresh()
          } else {
            feedback.setError(result.error || 'Failed to add to notebook')
          }
        })
        .catch((err) => {
          console.error('[DISCOVER_TAB] Add error:', err)
          const errorMessage = err instanceof Error ? err.message : 'Failed to add to notebook'
          feedback.setError(errorMessage)
        })
    },
    [router]
  )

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
              // Refresh could trigger here if needed
            }}
          />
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
            {!isLoading && !error && searchResults && searchResults.totalResults > 0 && (
              <SourceSpecificDiscoveryGrid
                results={searchResults}
                onAddToNotebook={handleAddToNotebook}
              />
            )}
          </div>
        </div>
      </div>
    </ErrorBoundary>
  )
}
