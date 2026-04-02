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

// Tab components — each gets the full viewport width
import { NotebookSelector } from "@/components/research-notebook/layout/NotebookSelector"

// Tab components
import { DiscoverTab } from "@/components/research-notebook/tabs/DiscoverTab"
import { ReviewTab } from "@/components/research-notebook/tabs/ReviewTab"
import { SynthesizeTab } from "@/components/research-notebook/tabs/SynthesizeTab"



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
    handleSearch,
    addFindingToNotebook,
    createNotebook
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

  const handleSynthesize = async () => {
    if (!activeNotebookId || workbench.isSearching || workbench.isThinking) return
    workbench.setIsThinking(true)
    
    try {
      // 1. Broad Narrative Meta-Synthesis
      const roundtableTask = synthesizeResearchRoundtable(
        activeNotebookId, 
        activeNotebook?.findings || []
      )

      // 2. High-Fidelity Graph Gap Analysis (GoAI)
      const graphGapTask = analyzeResearchGaps(
        activeNotebook?.findings || [],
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

  // Navigation helper — advances to next tab after an action
  const advanceTo = (tab: WorkflowTab) => setActiveTab(tab)

  // Derived state
  const evidenceCount = activeNotebook?.findings?.length || 0

  return (
    <div className="flex flex-col h-screen w-full bg-background overflow-hidden text-foreground">
      {/* ── Workflow Navigation Bar ── */}
      <div className="h-20 border-b border-border bg-background/80 backdrop-blur-xl px-6 flex items-center justify-between shrink-0 relative z-10 transition-all duration-300">
        {/* Left: Branding */}
        <div className="flex items-center gap-4 group">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20 group-hover:scale-105 transition-transform duration-300">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-100">
                Research Notebook
              </h1>
              <p className="text-slate-500 mt-1 uppercase text-[11px] font-bold tracking-[0.2em]">
                Think Bigger, Search Faster
              </p>
            </div>
          </div>
        </div>

        {/* Center: Workflow Tabs — the core UX improvement */}
        <div className="flex items-center gap-1.5 bg-muted/40 p-1.5 rounded-2xl border border-border/40 backdrop-blur-md shadow-inner">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as WorkflowTab)}
              className={cn(
                "flex items-center gap-2.5 px-6 py-3 rounded-xl text-[11px] font-black uppercase tracking-[0.12em] transition-colors relative z-0",
                activeTab === tab.id
                  ? "text-primary"
                  : "text-muted-foreground/40 hover:text-foreground/70"
              )}
            >
              {activeTab === tab.id && (
                <motion.div
                  layoutId="active-workflow-tab"
                  className="absolute inset-0 bg-background border border-primary/20 rounded-xl shadow-[0_8px_20px_-6px_rgba(59,130,246,0.15)] z-[-1]"
                  transition={{ type: "spring", bounce: 0.25, duration: 0.5 }}
                />
              )}
              <div className={cn("transition-all duration-500", activeTab === tab.id ? "scale-110 rotate-3" : "opacity-50 grayscale hover:grayscale-0")}>
                {tab.icon}
              </div>
              <span className="relative">{tab.label}</span>
              
              {/* Badge for context on discover tab */}
              {tab.id === 'discover' && results.length > 0 && (
                <Badge variant="outline" className="ml-1 h-5 px-2 text-[9px] font-black border-primary/20 text-primary bg-primary/5 animate-in fade-in zoom-in duration-500">
                  {results.length}
                </Badge>
              )}
              {/* Badge for review tab */}
              {tab.id === 'review' && evidenceCount > 0 && (
                <Badge variant="outline" className="ml-1 h-5 px-2 text-[9px] font-black border-emerald-500/20 text-emerald-600 bg-emerald-500/5">
                  {evidenceCount}
                </Badge>
              )}
            </button>
          ))}
        </div>

        {/* Right: Active notebook selector — The subtle management entry point */}
        <div className="flex items-center gap-4">
          <NotebookSelector 
            notebooks={notebooks}
            activeNotebookId={activeNotebookId}
            setActiveNotebookId={setActiveNotebookId}
            onNewNotebook={() => workbench.setIsNewNotebookDialogOpen(true)}
          />
        </div>
      </div>

      {/* ── Tab Content ── each tab gets the full remaining viewport */}
      <div className="flex-1 overflow-hidden relative">
        <AnimatePresence mode="wait">
          {activeTab === 'discover' && (
            <motion.div
              key="discover"
              initial={{ opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.99 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="absolute inset-0"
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
                onNavigateToReview={() => advanceTo('review')}
              />
            </motion.div>
          )}

          {activeTab === 'review' && (
            <motion.div
              key="review"
              initial={{ opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.99 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="absolute inset-0"
            >
              <ReviewTab
                activeNotebook={activeNotebook}
                notebooks={notebooks}
                selectFinding={workbench.setSelectedFinding}
                workbenchView={workbench.workbenchView}
                setWorkbenchView={workbench.setWorkbenchView}
                onNavigateToSynthesize={() => advanceTo('synthesize')}
                onNavigateToDiscover={() => advanceTo('discover')}
              />
            </motion.div>
          )}

          {activeTab === 'synthesize' && (
            <motion.div
              key="synthesize"
              initial={{ opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.99 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="absolute inset-0"
            >
              <SynthesisErrorBoundary>
                <SynthesizeTab
                  activeNotebook={activeNotebook}
                  activeNotebookId={activeNotebookId}
                  handleSynthesize={handleSynthesize}
                  isThinking={workbench.isThinking}
                  synthesisResults={workbench.synthesisResults}
                  messages={workbench.messages}
                  handleSendMessage={handleSendMessage}
                  onNavigateToDiscover={() => advanceTo('discover')}
                />
              </SynthesisErrorBoundary>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Modals — shared across all tabs */}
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
