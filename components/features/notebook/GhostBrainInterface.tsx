"use client"

import { useState, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, BrainCircuit, FolderOpen, Search, Network, Settings } from "lucide-react"
import { Button } from "@/components/atomic/button"
import { Separator } from "@/components/atomic/separator"

// Layout Components
import { SourceTray } from "./SourceTray"
import { GhostCommandCenter } from "./GhostCommandCenter"
import { UnifiedIngestionHub } from "./UnifiedIngestionHub"
import { NotebookHeader } from "./layout/NotebookHeader"
import { NotebookMainSurface } from "./layout/NotebookMainSurface"
import { NotebookWikiIndex } from "./layout/NotebookWikiIndex"
import { FindingReviewModal } from "./FindingReviewModal"
import { ModalsContainer } from "./layout/ModalsContainer"

// Types & Hooks
import { ResearchNotebook, FindingCard } from "@/types/research"
import { useNotebookView } from "@/lib/hooks/use-notebook-view"
import { toast } from "sonner"

// Actions (Logic remaining in orchestrator for coordination)
import { compoundEvidenceToWiki } from "@/lib/actions/research/wiki-actions"
import { syncNotebookToFilesystem } from "@/lib/actions/research/sync-actions"

interface GhostBrainInterfaceProps {
  activeNotebook: ResearchNotebook | undefined
  onUpdateSection: (notebookId: string, section: any) => void
  onDeleteSection: (id: string) => void
  onSearch: (query: string, focus?: string, filters?: any) => Promise<void>
  onSynthesize: (prompt: string) => Promise<void>
  onAddFinding: (finding: FindingCard) => Promise<void>
  onAddNote: (content: string) => Promise<void>
  onRemoveSource: (id: string, type: 'finding' | 'note') => Promise<void>
  onNewNotebook: () => void
  onRefresh: () => void
  onSelectNotebook: (id: string) => void
  notebooks: ResearchNotebook[]
  activeNotebookId: string | null
  searchResults: FindingCard[]
  isSearching: boolean
  isThinking: boolean
  selectedFinding?: FindingCard | null
  setSelectedFinding?: (f: FindingCard | null) => void
}

export function GhostBrainInterface({
  activeNotebook,
  onUpdateSection,
  onDeleteSection,
  onSearch,
  onSynthesize,
  onAddFinding,
  onAddNote,
  onRemoveSource,
  onNewNotebook,
  onRefresh,
  onSelectNotebook,
  notebooks,
  activeNotebookId,
  searchResults,
  isSearching,
  isThinking
}: GhostBrainInterfaceProps) {
  // 1. Integrated View State (Hardened Hook)
  const {
    viewMode,
    setViewMode,
    graphData,
    isLoadingGraph,
    handleModeToggle,
    handleLatentDiscovery
  } = useNotebookView({ activeNotebook, isThinking })

  // 2. Local UI State
  const [isCompounding, setIsCompounding] = useState(false)
  const [isSyncing, setIsSyncing] = useState(false)
  const [isAddingSource, setIsAddingSource] = useState(false)
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null)
  const [selectedFindingId, setSelectedFindingId] = useState<string | null>(null)

  const sections = activeNotebook?.wikiSections || []
  const selectedFinding = activeNotebook?.findings?.find((finding) => finding.id === selectedFindingId) || null

  // 3. Navigation Orchestration
  const scrollToSection = useCallback((idOrTitle: string) => {
    let section = sections.find(s => s.id === idOrTitle)
    if (!section) {
       section = sections.find(s => s.title.toLowerCase() === idOrTitle.toLowerCase())
    }

    if (section) {
      setActiveSectionId(section.id)
      const element = document.getElementById(`wiki-${section.id}`)
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    } else {
      toast.info(`Section "${idOrTitle}" not yet mapped in world model.`)
    }
  }, [sections])

  // 4. Logic Orchestration
  const handleOmegaIdeate = async () => {
    if (!activeNotebook) return
    setIsCompounding(true)
    try {
      const { omegaIdeate } = await import("@/lib/actions/notebook-intelligence")
      const result = await omegaIdeate([activeNotebook.findings?.map(f => f.title).join(", ") || ""])
      if (result) {
        toast.success("Strategic Ideation Complete")
        await onAddNote(result)
      }
    } catch (e) {
      toast.error("Omega Engine Offline")
    } finally {
      setIsCompounding(false)
    }
  }

  const handleCompound = async () => {
    if (!activeNotebook) return
    setIsCompounding(true)
    try {
      const { compoundEvidenceToWiki } = await import("@/lib/actions/research/wiki-actions")
      const result = await compoundEvidenceToWiki(
        activeNotebook.id,
        activeNotebook.findings || [],
        sections
      )
      if (result.success) {
        toast.success("Knowledge Compounding Complete")
        if (onRefresh) onRefresh()
      } else {
        toast.error(result.error || "Compounding failed")
      }
    } catch (e) {
      toast.error("Librarian Agent Offline")
    } finally {
      setIsCompounding(false)
    }
  }

  const handleSyncToFolder = async () => {
    if (!activeNotebook) return
    setIsSyncing(true)
    const result = await syncNotebookToFilesystem(activeNotebook.id)
    if (result.success) {
      toast.success("Research Folder Synchronized")
    } else {
      toast.error(result.error || "Folder Sync Failed")
    }
    setIsSyncing(false)
  }

  const openFinding = useCallback((findingId: string) => {
    const finding = activeNotebook?.findings?.find((item) => item.id === findingId)

    if (finding) {
      setSelectedFindingId(finding.id)
      return
    }

    toast.info("Finding not available in the active notebook.")
  }, [activeNotebook])

  return (
    <div className="h-full flex overflow-hidden bg-[#050505] text-[#e0e0e0] relative selection:bg-primary/20 selection:text-white">
      {/* MODERN OBSIDIAN RIBBON (Extreme Left) */}
      <aside className="w-14 border-r border-white/5 bg-black/20 flex flex-col items-center py-6 gap-6 z-50 shrink-0 backdrop-blur-xl">
        <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 text-primary mb-2 shadow-[0_0_15px_rgba(59,130,246,0.2)] group cursor-pointer hover:scale-110 transition-all">
          <BrainCircuit className="w-4 h-4" />
        </div>
        
        <div className="flex flex-col gap-4">
          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-[#ffffff20] hover:text-primary hover:bg-primary/5 transition-all outline-none">
            <Search className="w-4.5 h-4.5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-primary bg-primary/5 border border-primary/10 transition-all shadow-[0_0_10px_rgba(59,130,246,0.1)] outline-none">
            <FolderOpen className="w-4.5 h-4.5" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={handleOmegaIdeate}
            disabled={isCompounding}
            className="h-9 w-9 rounded-xl text-[#ffffff10] hover:text-indigo-400 hover:bg-indigo-500/5 transition-all outline-none"
          >
            <Network className="w-4.5 h-4.5" />
          </Button>
        </div>

        <div className="mt-auto flex flex-col gap-4">
          <Separator className="w-6 bg-white/5" />
          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-[#ffffff10] hover:text-foreground transition-all outline-none">
            <Settings className="w-4.5 h-4.5" />
          </Button>
        </div>
      </aside>

      {/* MAIN CONTENT STAGE */}
      <main className="flex-1 relative flex flex-col min-w-0 bg-[#050505]">
        <NotebookHeader 
          activeNotebook={activeNotebook}
          notebooks={notebooks}
          isSyncing={isSyncing}
          isThinking={isThinking}
          isCompounding={isCompounding}
          isSearching={isSearching}
          viewMode={viewMode}
          handleSyncToFolder={handleSyncToFolder}
          handleCompound={handleCompound}
          handleLatentDiscovery={handleLatentDiscovery}
          onNewNotebook={onNewNotebook}
          onSelectNotebook={onSelectNotebook}
        />

        <div className="flex-1 flex overflow-hidden bg-black/40">
          <SourceTray 
            activeNotebook={activeNotebook}
            onRemoveSource={onRemoveSource}
            onAddSource={() => {}}
            onSwitchNotebook={() => {}}
            onRefresh={onRefresh}
            onToggleSourceVisibility={() => {}}
          />

          <NotebookMainSurface 
            onUpdateSection={onUpdateSection}
            onDeleteSection={onDeleteSection}
            viewMode={viewMode}
            sections={sections}
            activeSectionId={activeSectionId}
            activeNotebookId={activeNotebookId || undefined}
            scrollToSection={scrollToSection}
            onSelectFinding={openFinding}
            isLoadingGraph={isLoadingGraph}
            graphData={graphData}
            setViewMode={setViewMode}
          />
        </div>

        {/* HUD Overlay */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-40">
           <GhostCommandCenter 
             onSearch={onSearch}
             onSynthesize={onSynthesize}
             onAddFinding={onAddFinding}
             isSearching={isSearching}
             isThinking={isThinking}
             searchResults={searchResults}
             activeFindings={activeNotebook?.findings || []}
             notebookId={activeNotebook?.id}
             onToggleUpload={() => setIsAddingSource(true)}
           />
        </div>
      </main>

      {/* WIKI INDEX (Obsidian Meta-Data) */}
      <NotebookWikiIndex 
        sections={sections}
        activeNotebook={activeNotebook}
        activeSectionId={activeSectionId}
        scrollToSection={scrollToSection}
        onToggleGraphMode={handleModeToggle}
      />

      {/* FULL-SCREEN OVERLAYS & MODALS */}
      <AnimatePresence>
        {isAddingSource && (
          <div className="fixed inset-0 z-[100] bg-background/60 backdrop-blur-xl flex items-center justify-center p-8">
             <motion.div 
               initial={{ opacity: 0, scale: 0.95, y: 40 }}
               animate={{ opacity: 1, scale: 1, y: 0 }}
               exit={{ opacity: 0, scale: 0.95, y: 40 }}
               className="w-full max-w-6xl h-full max-h-[85vh] bg-background border border-border/40 shadow-[0_30px_100px_rgba(0,0,0,0.1)] rounded-[3.5rem] relative overflow-hidden flex flex-col"
             >
                <div className="absolute top-10 right-10 z-[110]">
                   <Button 
                     variant="ghost" 
                     size="icon" 
                     onClick={() => setIsAddingSource(false)}
                     className="rounded-full bg-white/5 hover:bg-white/10 h-10 w-10 text-muted-foreground/40 hover:text-white"
                   >
                     <X className="w-5 h-5" />
                   </Button>
                </div>
                
                <div className="flex-1 overflow-hidden">
                  <UnifiedIngestionHub 
                    notebookId={activeNotebook?.id || ""}
                    activeFindings={activeNotebook?.findings || []}
                    onSearch={onSearch}
                    isSearching={isSearching}
                    searchResults={searchResults}
                    onAddFinding={onAddFinding}
                    onIngestionComplete={() => setIsAddingSource(false)}
                  />
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ModalsContainer 
        isNewNotebookDialogOpen={false}
        setIsNewNotebookDialogOpen={() => {}}
        handleCreateNotebook={async () => {}}
        selectedFinding={selectedFinding}
        setSelectedFinding={(finding) => setSelectedFindingId(finding?.id || null)}
        activeNotebookId={activeNotebook?.id || null}
        addFinding={async () => true}
      />
    </div>
  )
}
