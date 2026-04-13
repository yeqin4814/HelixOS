"use client"

import { useState, useCallback } from "react"
import { UnifiedIngestionHub } from "../UnifiedIngestionHub"
import { SourceSpecificDiscoveryGrid } from "../SourceSpecificDiscoveryGrid"
import { orchestrateDiscoverySearch, parseIntentWithAgent } from "@/lib/actions/research/discover-agent-actions"
import { addDiscoveryResultToNotebook } from "@/lib/actions/research/notebook-actions"
import { DiscoverySearchResults } from "@/types/research"
import { toast as sonnerToast } from "sonner"
import { FileStack } from "lucide-react"

interface DiscoverTabProps {
  notebookId?: string
}

export function DiscoverTab({ notebookId }: DiscoverTabProps) {
  const [searchResults, setSearchResults] = useState<DiscoverySearchResults | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [currentMode, setCurrentMode] = useState<'scout' | 'upload' | 'url' | 'search'>('search')

  const handleSearch = useCallback(async (query: string) => {
    if (!query.trim()) return

    try {
      setIsLoading(true)
      setError(null)
      const results = await orchestrateDiscoverySearch(query)
      setSearchResults(results)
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
    async (documentId: string, source: 'pubmed' | 'clinical-trials' | 'cochrane', targetNotebookId: string) => {
      if (!targetNotebookId) {
        sonnerToast.error('Please select a notebook first')
        return
      }

      try {
        await addDiscoveryResultToNotebook(documentId, source, targetNotebookId)
        sonnerToast.success(`Added to notebook`)
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to add to notebook'
        sonnerToast.error(errorMessage)
      }
    },
    []
  )

  return (
    <div className="flex-1 flex flex-col h-full bg-white">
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
          {error && (
            <div className="mb-6 p-8 rounded-xl bg-red/5 border border-red/20 text-red text-sm">
              <div className="font-semibold">Search Error</div>
              <div>{error}</div>
            </div>
          )}

          {!notebookId && !error && !searchResults && (
            <div className="mb-6 p-8 rounded-xl bg-primary/5 border border-primary/20 text-primary text-[11px] font-black uppercase tracking-[0.2em] text-center flex flex-col items-center gap-4 group hover:bg-primary/10 transition-all duration-500 font-fira">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:scale-105 transition-transform">
                <FileStack className="w-5 h-5" />
              </div>
              <p>Select or create a notebook from the header to begin scouting evidence.</p>
            </div>
          )}

          {searchResults && (
            <SourceSpecificDiscoveryGrid
              results={searchResults}
              onAddToNotebook={handleAddToNotebook}
            />
          )}
        </div>
      </div>
    </div>
  )
}
