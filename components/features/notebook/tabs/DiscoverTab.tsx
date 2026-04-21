"use client"

import { useState } from "react"
import { ScrollArea } from "@/components/atomic/scroll-area"
import { Button } from "@/components/atomic/button"
import { Badge } from "@/components/atomic/badge"
import { ResearchScouter } from "../ResearchScouter"
import { FileIngestionZone } from "../FileIngestionZone"
import { UnifiedIngestionHub } from "../UnifiedIngestionHub"
import { DiscoveryGrid } from "../DiscoveryGrid"
import { FindingCard, ResearchNotebook } from "@/types/research"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/atomic/tabs"
import { toast as sonnerToast } from "sonner"
import { FileStack, ArrowRight, Upload, Globe } from "lucide-react"

interface DiscoverTabProps {
  activeNotebook: ResearchNotebook | undefined
  handleSearch: (query: string, focus?: string, filters?: Record<string, unknown>) => void
  isSearching: boolean
  results: FindingCard[]
  notebooks: ResearchNotebook[]
  selectedIds: string[]
  toggleSelection: (id: string) => void
  handleBulkCollect: () => void
  addFinding: (notebookId: string, f: FindingCard) => Promise<boolean>
  setIsNewNotebookDialogOpen: (open: boolean) => void
  selectFinding: (f: FindingCard) => void
  onNavigateToReview: () => void
  onRefresh: () => void
}

export function DiscoverTab({
  activeNotebook,
  handleSearch,
  isSearching,
  results,
  notebooks,
  selectedIds,
  toggleSelection,
  handleBulkCollect,
  addFinding,
  setIsNewNotebookDialogOpen,
  selectFinding,
  onNavigateToReview,
  onRefresh
}: DiscoverTabProps) {
  // Results — full width scrollable grid
  return (
    <div className="h-full flex flex-col">
      {/* Unified Hub — prominent and versatile */}
      <div className="border-b border-border bg-background/60 backdrop-blur-xl px-8 py-10">
        <UnifiedIngestionHub 
          notebookId={activeNotebook?.id}
          activeFindings={activeNotebook?.findings}
          onSearch={handleSearch}
          isSearching={isSearching}
          searchResults={results}
          onAddFinding={async (f) => { if (activeNotebook) await addFinding(activeNotebook.id, f) }}

          onIngestionComplete={onRefresh}
        />

      </div>

      {/* Results — full width scrollable grid */}
      <ScrollArea className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto px-8 py-8">
          {!activeNotebook && (
            <div className="mb-6 p-8 rounded-xl bg-primary/5 border border-primary/20 text-primary text-[11px] font-black uppercase tracking-[0.2em] text-center flex flex-col items-center gap-4 group hover:bg-primary/10 transition-all duration-500 font-fira">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:scale-105 transition-transform">
                <FileStack className="w-5 h-5" />
              </div>
              <p>Select or create a notebook from the header to begin scouting evidence.</p>
            </div>
          )}
          <DiscoveryGrid
            results={results}
            notebooks={notebooks}
            isSearching={isSearching}
            selectedIds={selectedIds}
            onToggleSelection={toggleSelection}
            onBulkCollect={handleBulkCollect}
            onFeedback={(id, pos) => sonnerToast.info(pos ? "Prioritized content" : "Minimized content")}
            onCollect={async (f, nid) => {
              if (nid) await addFinding(nid, f)
              else if (activeNotebook?.id) await addFinding(activeNotebook.id, f)
              else setIsNewNotebookDialogOpen(true)
            }}
            onNewNotebook={() => setIsNewNotebookDialogOpen(true)}
            onFindingSelect={selectFinding}
            forcedView="grid"
          />
        </div>
      </ScrollArea>
    </div>
  )
}
