"use client"

import { useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { UnifiedIngestionHub } from "../UnifiedIngestionHub"
import { SourceSpecificDiscoveryGrid } from "../SourceSpecificDiscoveryGrid"
import { orchestrateDiscoverySearch, parseIntentWithAgent } from "@/lib/actions/research/discover-agent-actions"
import { addDiscoveryResultToNotebook } from "@/lib/actions/research/notebook-actions"
import { DiscoverySearchResults } from "@/types/research"
import { toast as sonnerToast } from "sonner"
import { FileStack } from "lucide-react"
import { ErrorBoundary } from "../ErrorBoundary"
import { 
  EmptyState, 
  LoadingState, 
  ErrorState, 
  NoResultsState, 
  PartialResultsWarning 
} from "../fallback/DiscoveryStates"

interface DiscoverTabProps {
  notebookId?: string
}

export function DiscoverTab({ notebookId }: DiscoverTabProps) {
  const router = useRouter()
  const [searchResults, setSearchResults] = useState<DiscoverySearchResults | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [currentMode, setCurrentMode] = useState<'scout' | 'upload' | 'url' | 'search'>('search')
  const [lastQuery, setLastQuery] = useState<string>('')

  const handleSearch = useCallback(async (query: string) => {
    if (!query.trim()) return

    try {
      setIsLoading(true)
      setError(null)
      setLastQuery(query)
      const results = await orchestrateDiscoverySearch(query)
      setSearchResults(results)
      
      // Show partial failure warning if some sources failed
      if (results.failedSources && results.failedSources.length > 0) {
        sonnerToast.warning(
          `Search completed with partial results. ${results.failedSources.join(', ')} temporarily unavailable.`
        )
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Search failed. Please try again.'
      setError(errorMessage)
      setSearchResults(null)
      sonnerToast.error(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const handleAddToNotebook = useCallback(
    (documentId: string, source: string, targetNotebookId?: string) => {
      console.log('[DISCOVER_TAB] Add to notebook clicked', { documentId, source, targetNotebookId })
      if (!targetNotebookId) {
        console.log('[DISCOVER_TAB] No notebook selected')
        sonnerToast.error('Please select a notebook first')
        return
      }

      // Fire and forget - handle async operation without blocking
      addDiscoveryResultToNotebook(documentId, source as 'pubmed' | 'clinical-trials' | 'cochrane', targetNotebookId)
        .then((result) => {
          console.log('[DISCOVER_TAB] Add result:', result)
          if (result.success) {
            sonnerToast.success(`Added to notebook`)
            // Refresh the page to show the newly added item
            router.refresh()
          } else {
            sonnerToast.error(result.error || 'Failed to add to notebook')
          }
        })
        .catch((err) => {
          console.error('[DISCOVER_TAB] Add error:', err)
          const errorMessage = err instanceof Error ? err.message : 'Failed to add to notebook'
          sonnerToast.error(errorMessage)
        })
    },
    [router]
  )

  const handleRetry = useCallback(() => {
    if (lastQuery) {
      handleSearch(lastQuery)
    }
  }, [lastQuery, handleSearch])

  return (
    <ErrorBoundary>
      <div className="flex-1 flex flex-col h-full bg-background">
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

            {/* Empty state - no results yet */}
            {!notebookId && !error && !isLoading && !searchResults && (
              <div className="mb-6 p-8 rounded-xl bg-primary/5 border border-primary/20 text-primary text-[11px] font-black uppercase tracking-[0.2em] text-center flex flex-col items-center gap-4 group hover:bg-primary/10 transition-all duration-500 font-fira">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <FileStack className="w-5 h-5" />
                </div>
                <p>Select or create a notebook from the header to begin scouting evidence.</p>
              </div>
            )}

            {/* Show empty state when no results (after search) */}
            {!isLoading && !error && searchResults && searchResults.totalResults === 0 && (
              <NoResultsState query={lastQuery} />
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
