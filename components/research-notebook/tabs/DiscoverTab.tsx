"use client"

import { useState } from "react"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ResearchScouter } from "../ResearchScouter"
import { FileIngestionZone } from "../FileIngestionZone"
import { DiscoveryGrid } from "../DiscoveryGrid"
import { FindingCard, ResearchNotebook } from "@/types/research"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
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
}: DiscoverTabProps) {
  const [sourceMode, setSourceMode] = useState<'scout' | 'upload'>('scout')

  return (
    <div className="h-full flex flex-col">
      {/* Search area — full width, prominent */}
      <div className="border-b border-border bg-background/60 backdrop-blur-xl px-8 py-6">
        <div className="max-w-4xl mx-auto">
          <Tabs value={sourceMode} onValueChange={(v) => setSourceMode(v as 'scout' | 'upload')} className="w-full">
            <div className="flex items-center justify-between mb-4">
              <TabsList className="h-10 bg-muted/50 p-1 rounded-xl">
                <TabsTrigger value="scout" className="text-[11px] font-black uppercase tracking-widest rounded-lg px-5 data-[state=active]:bg-primary/10 data-[state=active]:text-primary transition-all">
                  <Globe className="w-3.5 h-3.5 mr-2" /> Global Scout
                </TabsTrigger>
                <TabsTrigger value="upload" className="text-[11px] font-black uppercase tracking-widest rounded-lg px-5 data-[state=active]:bg-emerald-500/10 data-[state=active]:text-emerald-500 transition-all">
                  <Upload className="w-3.5 h-3.5 mr-2" /> Local Files
                </TabsTrigger>
              </TabsList>

              {/* CTA to advance */}
              {activeNotebook && (activeNotebook.findings?.length || 0) > 0 && (
                <Button
                  onClick={onNavigateToReview}
                  variant="outline"
                  className="rounded-xl h-10 px-6 text-[11px] font-black uppercase tracking-widest border-primary/20 text-primary hover:bg-primary/5 transition-all"
                >
                  <FileStack className="w-3.5 h-3.5 mr-2" />
                  Review {activeNotebook.findings?.length} Evidence
                  <ArrowRight className="w-3.5 h-3.5 ml-2" />
                </Button>
              )}
            </div>

            <TabsContent value="scout" className="mt-0">
              <ResearchScouter onSearch={handleSearch} isSearching={isSearching} />
            </TabsContent>
            <TabsContent value="upload" className="mt-0">
              <FileIngestionZone notebookId={activeNotebook?.id || ""} />
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Results — full width scrollable grid */}
      <ScrollArea className="flex-1">
        <div className="max-w-6xl mx-auto px-8 py-8">
          {!activeNotebook && (
            <div className="mb-6 p-8 rounded-[2rem] bg-primary/5 border border-primary/20 text-primary text-[11px] font-black uppercase tracking-[0.2em] text-center flex flex-col items-center gap-4 group hover:bg-primary/10 transition-all duration-500">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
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
