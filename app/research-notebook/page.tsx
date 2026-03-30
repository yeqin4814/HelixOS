"use client"

import { useState, useCallback, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  Library, 
  Search, 
  Plus, 
  Settings2,
  BrainCircuit, 
  Workflow, 
  ShieldCheck,
  Globe,
  Loader2,
  Share2,
  Sparkles,
  Network,
  TrendingUp,
  FlaskConical
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

// Modular Components
import { DiscoveryGrid } from "@/components/research-notebook/DiscoveryGrid"
import { SidebarScout, Message } from "@/components/research-notebook/SidebarScout"
import { ResearchScouter } from "@/components/research-notebook/ResearchScouter"
import { FindingDetailDialog } from "@/components/research-notebook/FindingDetailDialog"

// Hooks
import { useResearchCollections } from "@/lib/hooks/use-research-collections"
import { useDiscovery } from "@/lib/hooks/use-discovery"

// Centralized Types
import { FindingCard } from "@/types/research"

// Actions
import { synthesizeResearchRoundtable } from "@/lib/actions/research/synthesis-actions"
import { toast as sonnerToast } from "sonner"

export default function ResearchNotebookPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [showGraph, setShowGraph] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    { role: 'agent', content: 'Helix Evidence Sidekick active. Deploying Scout Missions as requested.', timestamp: new Date() }
  ])
  const [isThinking, setIsThinking] = useState(false)
  const [isNewCollectionDialogOpen, setIsNewCollectionDialogOpen] = useState(false)
  const [newCollectionName, setNewCollectionName] = useState("")
  const [isCreatingInline, setIsCreatingInline] = useState(false)

  // Use Custom Hooks (Architecture Review Improvement)
  const { 
    results, isSearching, selectedIds, handleSearch, toggleSelection, selectFinding, 
    selectedFinding, isFetchingDetails, fullContent, closeFindingDetail, setSelectedIds
  } = useDiscovery()

  const {
    collections, activeCollectionId, setActiveCollectionId, createCollection, 
    addFindingToCollection, isCreating
  } = useResearchCollections()

  const handleBulkCollect = useCallback(async () => {
    if (selectedIds.length === 0) return
    let successCount = 0
    for (const id of selectedIds) {
      const finding = results.find(r => r.id === id)
      if (finding) {
        const success = await addFindingToCollection(finding)
        if (success) successCount++
      }
    }
    if (successCount > 0) {
      sonnerToast.success(`Unified ${successCount} findings into collection`)
      setSelectedIds([])
    }
  }, [selectedIds, results, addFindingToCollection, setSelectedIds])

  const handleSendMessage = useCallback((msg: string) => {
    setMessages(prev => [...prev, { role: 'user', content: msg, timestamp: new Date() }])
    handleSearch(msg) // Trigger scout mission via chat
  }, [handleSearch])

  const handleFeedback = useCallback((id: string, isPositive: boolean) => {
    sonnerToast.info(isPositive ? "Helix will prioritize similar clinical insights." : "Helix will minimize similar results.")
  }, [])

  const handleSynthesize = useCallback(async () => {
    setIsThinking(true)
    try {
      const response = await synthesizeResearchRoundtable(activeCollectionId || "discovery_temp", results)
      if (response.success && response.synthesis) {
        setMessages(prev => [...prev, { role: 'agent', content: response.synthesis.summary, timestamp: new Date() }])
        sonnerToast.success("Synthesis mission successful.")
      }
    } catch (error) {
      sonnerToast.error("Synthesis failed.")
    } finally {
      setIsThinking(false)
    }
  }, [results, activeCollectionId])

  return (
    <div className="flex h-screen bg-background font-sans selection:bg-primary/20">
      <SidebarScout 
        isOpen={isSidebarOpen} 
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        onSendMessage={handleSendMessage}
        messages={messages}
        isThinking={isThinking}
        collections={collections}
        activeCollectionId={activeCollectionId}
        onSelectCollection={setActiveCollectionId}
        onNewCollection={() => setIsNewCollectionDialogOpen(true)}
      />

      <main className="flex-1 flex flex-col overflow-hidden relative">
        <div className="flex-1 flex flex-col bg-background/50 relative overflow-hidden">
            <div className="absolute inset-0 bg-grid-slate-100/[0.03] dark:bg-grid-slate-700/[0.03] -z-10" />
            
            <div className="flex flex-col h-full border-l border-border bg-background/40 backdrop-blur-md">
                {/* Search Bar (Top Center) */}
                <div className="px-10 py-8 border-b border-border bg-muted/20">
                    <div className="max-w-4xl mx-auto">
                        <ResearchScouter 
                            onSearch={handleSearch}
                            isSearching={isSearching}
                        />
                    </div>
                </div>

                {/* Results Workspace */}
                <div className="flex-1 flex flex-col overflow-hidden">
                    <div className="p-6 px-10 flex items-center justify-between bg-card/30 backdrop-blur-sm border-b border-border/50">
                        <div className="flex items-center gap-8">
                            <div className="space-y-1">
                                <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50">Knowledge Feed</span>
                                <div className="flex items-center gap-2">
                                    <h3 className="text-xl font-bold text-foreground tracking-tight">Literature & Trials</h3>
                                    <Badge variant="secondary" className="bg-primary/5 text-primary border border-primary/10 rounded-lg">{results.length}</Badge>
                                </div>
                            </div>
                        </div>
 
                        {/* View Controls */}
                        <div className="p-1 bg-muted border border-border rounded-xl flex items-center gap-1 shadow-sm">
                            <Button 
                                variant={!showGraph ? "secondary" : "ghost"} 
                                size="sm" 
                                onClick={() => setShowGraph(false)}
                                className={cn("text-[10px] font-black uppercase tracking-widest h-8 px-4 rounded-lg transition-all", !showGraph && "bg-background text-foreground shadow-sm")}
                            >
                                Grid View
                            </Button>
                            <Button 
                                variant={showGraph ? "secondary" : "ghost"} 
                                size="sm" 
                                onClick={() => setShowGraph(true)}
                                className={cn("text-[10px] font-black uppercase tracking-widest h-8 px-4 rounded-lg transition-all", showGraph && "bg-background text-foreground shadow-sm")}
                            >
                                <Network className="w-3.5 h-3.5 mr-2" /> KT View
                            </Button>
                        </div>
                    </div>

                    <ScrollArea className="flex-1 p-10">
                        <DiscoveryGrid 
                          results={results}
                          collections={collections}
                          isSearching={isSearching}
                          selectedIds={selectedIds}
                          onToggleSelection={toggleSelection}
                          onBulkCollect={handleBulkCollect}
                          onFeedback={handleFeedback}
                          onCollect={async (f, cid) => { await addFindingToCollection(f, cid) }}
                          onNewCollection={() => setIsCreatingInline(true)}
                          onFindingSelect={selectFinding}
                          forcedView={showGraph ? 'graph' : 'grid'}
                        />

                        {/* Synthesis Section (Integrated) */}
                        <div className="mt-20 border-t border-border pt-10 pb-20">
                            <div className="flex items-center justify-between mb-10">
                                <div className="space-y-1">
                                    <h3 className="text-xl font-bold text-foreground tracking-tight">Synthesis Insights</h3>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">Contextual Reasoning from Discovery</p>
                                </div>
                                <Button 
                                    onClick={handleSynthesize}
                                    disabled={results.length === 0}
                                    className="bg-primary hover:bg-primary/90 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] px-8 h-12 shadow-lg shadow-primary/20 transition-all active:scale-95"
                                >
                                    <BrainCircuit className="w-4 h-4 mr-2" /> Trigger Roundtable
                                </Button>
                            </div>
                        </div>
                    </ScrollArea>
                </div>
            </div>
        </div>
      </main>

      <Dialog open={isNewCollectionDialogOpen} onOpenChange={setIsNewCollectionDialogOpen}>
          <DialogContent className="sm:max-w-md bg-background border-border rounded-[2rem] p-8">
              <DialogHeader>
                  <DialogTitle className="text-xl font-bold tracking-tight">New Synthesis Collection</DialogTitle>
              </DialogHeader>
              <div className="space-y-6 pt-4">
                  <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 px-1">Collection Name</Label>
                      <Input 
                          placeholder="e.g., ADMET Toxicity Leads 2024" 
                          value={newCollectionName}
                          onChange={(e) => setNewCollectionName(e.target.value)}
                          className="rounded-2xl border-border bg-muted/20 h-14 px-6 text-sm font-medium focus-visible:ring-primary/20 transition-all"
                      />
                  </div>
              </div>
              <DialogFooter className="pt-6">
                  <Button 
                      onClick={() => {
                        createCollection(newCollectionName)
                        setIsNewCollectionDialogOpen(false)
                        setNewCollectionName("")
                      }}
                      className="bg-primary hover:bg-primary/90 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] px-8 h-12 w-full transition-all active:scale-95 shadow-md"
                  >
                      Initialize Collection
                  </Button>
              </DialogFooter>
          </DialogContent>
      </Dialog>

      <FindingDetailDialog 
        finding={selectedFinding}
        isOpen={!!selectedFinding}
        onClose={closeFindingDetail}
        onCollect={addFindingToCollection}
        isFetchingDetails={isFetchingDetails}
        fullContent={fullContent}
      />
    </div>
  )
}
