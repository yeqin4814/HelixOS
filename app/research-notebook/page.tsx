"use client"

import { useState } from "react"
import { useWorkbenchState } from "@/lib/hooks/use-workbench-state"
import { ModalsContainer } from "@/components/research-notebook/layout/ModalsContainer"
import { SynthesisErrorBoundary } from "@/components/research-notebook/SynthesisErrorBoundary"
import { ResearchGraphProvider } from "@/context/research-graph-context"
import { useResearchGraphActions } from "@/lib/hooks/use-research-graph-actions"
import { synthesizeResearchRoundtable } from "@/lib/actions/research/synthesis-actions"
import { analyzeResearchGaps, GapInsight } from "@/lib/agents/discovery/graph-synthesis"
import { Message, SynthesisInsight } from "@/types/research"
import { toast as sonnerToast } from "sonner"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"
import { useSidebar } from "@/components/shell/sidebar-context"

// Tab components — each gets the full viewport width
import { NotebookSelector } from "@/components/research-notebook/layout/NotebookSelector"

// Tab components
import { DiscoverTab } from "@/components/research-notebook/tabs/DiscoverTab"
import { ReviewTab } from "@/components/research-notebook/tabs/ReviewTab"
import { SynthesizeTab } from "@/components/research-notebook/tabs/SynthesizeTab"
import { SourceTray } from "@/components/research-notebook/SourceTray"



// Icons
import {
  Search,
  FileStack,
  BrainCircuit,
  Sparkles,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"

function createMessage(role: 'user' | 'assistant', content: string): Message {
  return {
    id: Math.random().toString(36).substring(7),
    role,
    content,
    timestamp: new Date()
  }
}

type WorkflowTab = 'discover' | 'review' | 'synthesize'

const TABS: { id: WorkflowTab; label: string; icon: React.ReactNode; description: string }[] = [
  { id: 'discover', label: 'Discover', icon: <Search className="w-4 h-4" />, description: 'Scout topics & find evidence' },
  { id: 'review', label: 'Review', icon: <FileStack className="w-4 h-4" />, description: 'Examine collected evidence' },
  { id: 'synthesize', label: 'Synthesize', icon: <BrainCircuit className="w-4 h-4" />, description: 'AI-powered analysis' },
]

export default function ResearchNotebookPage() {
  return (
    <ResearchGraphProvider>
      <ResearchNotebookContent />
    </ResearchGraphProvider>
  )
}

function ResearchNotebookContent() {
  // 1. Workflow tab state
  const [activeTab, setActiveTab] = useState<WorkflowTab>('discover')
  
  // 2. Centralized State & Logic Hooks
  const workbench = useWorkbenchState()
  const {
    notebooks,
    activeNotebookId,
    setActiveNotebookId,
    activeNotebook,
    edges, // The semantic relationships extracted in background
    results,
    loadNotebooks,
    handleSearch,
    addFindingToNotebook,
    createNotebook,
    removeFinding,
    removeNote,
    updateWikiSection, // Support for wiki persistence
    deleteWikiSection
  } = useResearchGraphActions() // Using the KG-enhanced hook

  // 3. Functional Handlers
  const onSearch = async (query: string, focus?: string, filters?: Record<string, unknown>) => {
    await handleSearch(query, workbench.setIsSearching, focus, filters)
  }

  const handleBulkCollect = async () => {
    if (!activeNotebookId || workbench.selectedIds.length === 0) return
    
    let successCount = 0
    for (const id of workbench.selectedIds) {
      const finding = results.find(f => f.id === id)
      if (finding) {
        const success = await addFindingToNotebook(activeNotebookId, finding)
        if (success) successCount++
      }
    }
    
    if (successCount > 0) {
      sonnerToast.success(`Integrated ${successCount} evidence nodes`)
      workbench.setSelectedIds([])
    }
  }

  const handleWikiAgentAction = async (agentId: string) => {
    if (!activeNotebookId || workbench.isThinking) return
    workbench.setIsThinking(true)
    
    try {
      const { runWikiAgentMission } = await import("@/lib/agents/research/wiki-agents")
      
      const sources = [
        ...(activeNotebook?.findings?.map(f => ({ 
          title: f.title, 
          content: f.findings || '', 
          type: 'finding' 
        })) || []),
        ...(activeNotebook?.nativeNotes?.map(n => ({ 
          title: n.title, 
          content: n.content || '', 
          type: 'note' 
        })) || [])
      ]

      if (sources.length === 0) {
        sonnerToast.error("No evidence found to synthesize. Collect some findings first.")
        return
      }

      const newSection = await runWikiAgentMission(agentId as any, sources)
      
      if (newSection) {
        const result = await updateWikiSection(activeNotebookId, newSection)
        if (result) {
          sonnerToast.success(`Synthesis Complete: ${newSection.title}`)
          workbench.addMessage(createMessage('assistant', `Agent ${agentId} has published a new synthesis section: "${newSection.title}".`))
        }
      }
    } catch (err) {
      console.error("[RESEARCH] Wiki Agent Action failed:", err)
      sonnerToast.error("Agent Mission Failed")
    } finally {
      workbench.setIsThinking(false)
    }
  }

  const handleDeleteWikiSection = async (sectionId: string) => {
    if (!activeNotebookId) return
    const success = await deleteWikiSection(activeNotebookId, sectionId)
    if (success) {
      sonnerToast.success("Wiki section removed")
    }
  }

  const handleSynthesize = async () => {
    if (!activeNotebookId || workbench.isSearching || workbench.isThinking) return
    workbench.setIsThinking(true)
    
    try {
      const allSources = [
        ...(activeNotebook?.findings?.map(f => ({ ...f, type: 'finding', findings: f.findings || '' })) || []),
        ...(activeNotebook?.nativeNotes?.map(n => ({ 
          id: n.id, 
          title: n.title, 
          findings: n.content?.substring(0, 1000) || '', 
          entities: [],
          type: 'note' 
        })) || [])
      ]

      // 1. Broad Narrative Meta-Synthesis
      const roundtableTask = synthesizeResearchRoundtable(
        activeNotebookId, 
        allSources
      )

      // 2. High-Fidelity Graph Gap Analysis (GoAI)
      const graphGapTask = analyzeResearchGaps(
        allSources as any,
        edges // Using semantic links from the extraction agent
      )

      const [roundtableResult, graphGaps] = await Promise.all([roundtableTask, graphGapTask])
      
      if (!roundtableResult.success || !roundtableResult.synthesis) {
        throw new Error(roundtableResult.error || "Synthesis failed")
      }
      
      const synth = roundtableResult.synthesis
      const initialResults: SynthesisInsight[] = [{
        id: synth.id,
        title: synth.title,
        insight: synth.content,
        relevance: 1.0,
        evidenceIds: activeNotebook?.findings?.map(f => f.id) || []
      }]

      // 3. Merge emergent structural gaps
      const gapResults: SynthesisInsight[] = graphGaps.map((gap: GapInsight) => ({
        id: Math.random().toString(36).substring(7),
        title: `[KT GAP] ${gap.title}`,
        insight: gap.description,
        relevance: gap.confidence,
        evidenceIds: gap.evidenceIds
      }))

      workbench.setSynthesisResults([...initialResults, ...gapResults])
      
      const feedback = `Synthesized ${activeNotebook?.findings?.length} findings. identified ${gapResults.length} structural connections/gaps.`
      workbench.addMessage(createMessage('assistant', feedback))
    } catch (err: unknown) {
      const error = err instanceof Error ? err : new Error(String(err));
      console.error("[RESEARCH] Enhanced Synthesis failed:", error)
      sonnerToast.error("Synthesis pipeline failure")
    } finally {
      workbench.setIsThinking(false)
    }
  }

  const handleSendMessage = async (content: string) => {
    const userMsg = createMessage('user', content)
    workbench.addMessage(userMsg)
    
    try {
      const res = await fetch('/api/research/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          messages: [...workbench.messages, userMsg],
          notebookId: activeNotebookId
        })
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      
      const chatData = await res.json()
      workbench.addMessage(createMessage('assistant', chatData.response))
    } catch (err) {
      console.error("[RESEARCH] Chat failed:", err)
      sonnerToast.error("Intelligence offline")
    }
  }

  const handleRemoveSource = async (id: string, type: 'finding' | 'note') => {
    if (!activeNotebookId) return
    const success = type === 'finding' 
      ? await removeFinding(activeNotebookId, id)
      : await removeNote(activeNotebookId, id)
    
    if (success) {
      sonnerToast.success("Source removed from notebook")
    } else {
      sonnerToast.error("Failed to remove source")
    }
  }

  // Navigation helper — advances to next tab after an action
  const advanceTo = (tab: WorkflowTab) => setActiveTab(tab)

  // Derived state
  const evidenceCount = (activeNotebook?.findings?.length || 0) + (activeNotebook?.nativeNotes?.length || 0)

  const { isCollapsed } = useSidebar()

  return (
    <div className="flex flex-col h-screen w-full bg-background overflow-hidden text-foreground selection:bg-primary/20">
      {/* ── Floating Spatial Navigation Handle ── */}
      <header 
        className={cn(
          "fixed top-24 z-[9001] right-0 flex justify-center pointer-events-none transition-all duration-500",
          isCollapsed ? "left-20" : "left-64"
        )}
      >
        <div className="w-full max-w-6xl px-6">
          <div className="glass-premium rounded-[2.5rem] p-2 flex items-center justify-between pointer-events-auto border-border/40 shadow-2xl backdrop-blur-3xl animate-in slide-in-from-top-8 duration-1000 ease-out">
          {/* Left: Branding & Registry Handle */}
          <div className="flex items-center gap-8 pl-8">
            <div className="flex flex-col">
              <h1 className="text-sm font-black uppercase tracking-[0.25em] text-primary font-fira animate-pulse-slow">
                Research Workspace
              </h1>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                <p className="text-[9px] font-bold text-muted-foreground/40 uppercase tracking-[0.15em] font-fira">
                   Sovereign Agent Node v4.2
                </p>
              </div>
            </div>
            
            <div className="h-6 w-px bg-border/20 mx-2" />
            
            {/* Center: Workflow Tabs */}
            <nav className="flex items-center gap-1.5 bg-muted/30 p-1.5 rounded-3xl border border-border/10">
              {TABS.map((tab) => {
                const isActive = activeTab === tab.id
                const count = tab.id === 'discover' ? results.length : tab.id === 'review' ? evidenceCount : 0
                
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as WorkflowTab)}
                    className={cn(
                      "relative px-6 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all duration-500 font-fira group",
                        isActive 
                        ? "text-primary dark:text-white" 
                        : "text-muted-foreground/70 hover:text-muted-foreground"
                    )}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="activeSpatialTab"
                        className="absolute inset-0 bg-white dark:bg-primary shadow-premium rounded-2xl z-0"
                        transition={{ type: "spring", bounce: 0.15, duration: 0.8 }}
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-2.5">
                      <div className={cn("transition-transform duration-500 group-hover:scale-110", isActive && "scale-110")}>
                        {tab.icon}
                      </div>
                      {tab.label}
                      {count > 0 && (
                        <span className={cn(
                          "ml-1 w-5 h-5 rounded-full flex items-center justify-center text-[8px] font-black border transition-colors",
                          isActive 
                            ? "bg-primary/10 border-primary/20 text-primary dark:bg-white/20 dark:border-white/20 dark:text-white" 
                            : "bg-muted border-border text-muted-foreground/40"
                        )}>
                          {count}
                        </span>
                      )}
                    </span>
                  </button>
                )
              })}
            </nav>
          </div>

          {/* Right: Repository Management */}
          <div className="flex items-center gap-4 pr-3">
             <NotebookSelector 
              notebooks={notebooks}
              activeNotebookId={activeNotebookId}
              setActiveNotebookId={setActiveNotebookId}
              onNewNotebook={() => workbench.setIsNewNotebookDialogOpen(true)}
            />
            
            <div className="h-10 w-10 rounded-2xl bg-gradient-to-tr from-primary via-indigo-500 to-discovery p-[1px] shadow-lg active:scale-90 transition-all duration-300 group cursor-pointer">
              <div className="w-full h-full rounded-2xl bg-background flex items-center justify-center group-hover:bg-transparent transition-colors">
                <Sparkles className="w-4 h-4 text-primary group-hover:text-white transition-colors" />
              </div>
            </div>
          </div>
          </div>
        </div>
      </header>
      
      <main className="flex-1 overflow-hidden pt-52 flex relative">
        <SourceTray 
          activeNotebook={activeNotebook}
          onRemoveSource={handleRemoveSource}
          onToggleSourceVisibility={() => {}}
        />
        
        {/* ── Content Viewport ── */}
        <div className="flex-1 overflow-hidden">
          <AnimatePresence mode="wait">
            {activeTab === 'discover' && (
              <motion.div
                key="discover"
                initial={{ opacity: 0, filter: "blur(10px)", scale: 0.98 }}
                animate={{ opacity: 1, filter: "blur(0px)", scale: 1 }}
                exit={{ opacity: 0, filter: "blur(10px)", scale: 1.02 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="h-full flex flex-col"
              >
                <DiscoverTab 
                  activeNotebook={activeNotebook}
                  handleSearch={onSearch}
                  isSearching={workbench.isSearching}
                  results={results}
                  notebooks={notebooks}
                  selectedIds={workbench.selectedIds}
                  toggleSelection={workbench.toggleSelection}
                  handleBulkCollect={handleBulkCollect}
                  addFinding={addFindingToNotebook}
                  setIsNewNotebookDialogOpen={workbench.setIsNewNotebookDialogOpen}
                  selectFinding={workbench.setSelectedFinding}
                  onNavigateToReview={() => setActiveTab('review')}
                  onRefresh={loadNotebooks}
                />
              </motion.div>
            )}

            {activeTab === 'review' && (
              <motion.div
                key="review"
                initial={{ opacity: 0, filter: "blur(10px)", scale: 0.98 }}
                animate={{ opacity: 1, filter: "blur(0px)", scale: 1 }}
                exit={{ opacity: 0, filter: "blur(10px)", scale: 1.02 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="h-full"
              >
                <ReviewTab 
                  activeNotebook={activeNotebook} 
                  notebooks={notebooks}
                  selectFinding={workbench.setSelectedFinding}
                  workbenchView={workbench.workbenchView}
                  setWorkbenchView={workbench.setWorkbenchView}
                  onNavigateToSynthesize={() => setActiveTab('synthesize')}
                  onNavigateToDiscover={() => setActiveTab('discover')}
                />
              </motion.div>
            )}

            {activeTab === 'synthesize' && (
              <motion.div
                key="synthesize"
                initial={{ opacity: 0, filter: "blur(10px)", scale: 0.98 }}
                animate={{ opacity: 1, filter: "blur(0px)", scale: 1 }}
                exit={{ opacity: 0, filter: "blur(10px)", scale: 1.02 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="h-full"
              >
                <SynthesisErrorBoundary>
                  <SynthesizeTab 
                    activeNotebook={activeNotebook}
                    activeNotebookId={activeNotebookId}
                    handleSynthesize={handleSynthesize}
                    handleWikiAgentAction={handleWikiAgentAction}
                    handleDeleteWikiSection={handleDeleteWikiSection}
                    handleUpdateWikiSection={updateWikiSection}
                    isThinking={workbench.isThinking}
                    synthesisResults={workbench.synthesisResults}
                    messages={workbench.messages}
                    handleSendMessage={handleSendMessage}
                    onNavigateToDiscover={() => setActiveTab('discover')}
                  />
                </SynthesisErrorBoundary>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Global Overlays */}
      <ModalsContainer 
        isNewNotebookDialogOpen={workbench.isNewNotebookDialogOpen}
        setIsNewNotebookDialogOpen={workbench.setIsNewNotebookDialogOpen}
        handleCreateNotebook={createNotebook}
        selectedFinding={workbench.selectedFinding}
        setSelectedFinding={workbench.setSelectedFinding}
        activeNotebookId={activeNotebookId}
        addFinding={addFindingToNotebook}
      />
    </div>
  )
}
