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
import { FileIngestionZone } from "@/components/research-notebook/FileIngestionZone"

// Native Stores & Actions
import { useColumnLayout } from "@/lib/store/use-column-layout"
import { useNativeCollections } from "@/lib/store/use-native-collections"
import { initializeResearchDB } from "@/lib/actions/research/init-db"

// Hooks
import { useDiscovery } from "@/lib/hooks/use-discovery"

// Centralized Types
import { FindingCard, ResearchCollection } from "@/types/research"

// Actions
import { synthesizeResearchRoundtable } from "@/lib/actions/research/synthesis-actions"
import { toast as sonnerToast } from "sonner"
import { PanelLeftClose, PanelLeft, PanelRightClose, PanelRight, Layers, Layout, MessageSquare } from "lucide-react"

export default function ResearchNotebookPage() {
  const { 
    isSourcesOpen, isInsightsOpen, isChatOpen, 
    toggleSources, toggleInsights, toggleChat, focusMode, setFocusMode 
  } = useColumnLayout()
  
  const {
    collections, activeCollectionId, setActiveCollection, 
    fetchCollections, createCollection, addFinding, isLoading
  } = useNativeCollections()

  const [showGraph, setShowGraph] = useState(false)
  const [workbenchView, setWorkbenchView] = useState<'grid' | 'graph'>('grid')
  const [messages, setMessages] = useState<Message[]>([
    { role: 'agent', content: 'Helix Native Workbench active. 0ms local persistence enabled.', timestamp: new Date() }
  ])
  const [isThinking, setIsThinking] = useState(false)
  const [isNewCollectionDialogOpen, setIsNewCollectionDialogOpen] = useState(false)
  const [newCollectionName, setNewCollectionName] = useState("")
  const [newCollectionDescription, setNewCollectionDescription] = useState("")
  const [sourcesMode, setSourcesMode] = useState<'scout' | 'upload'>('scout')

  // Initial Sync & DB Setup
  useEffect(() => {
    const init = async () => {
      await initializeResearchDB()
      await fetchCollections()
    }
    init()
  }, [])

  // Discovery Logic
  const { 
    results, isSearching, selectedIds, handleSearch, toggleSelection, selectFinding, 
    selectedFinding, isFetchingDetails, fullContent, closeFindingDetail, setSelectedIds
  } = useDiscovery()

  const activeCollection = collections.find(c => c.id === activeCollectionId)

  const handleBulkCollect = useCallback(async () => {
    if (selectedIds.length === 0 || !activeCollectionId) return
    let successCount = 0
    for (const id of selectedIds) {
      const finding = results.find(r => r.id === id)
      if (finding) {
        const success = await addFinding(activeCollectionId, finding)
        if (success) successCount++
      }
    }
    if (successCount > 0) {
      sonnerToast.success(`Unified ${successCount} findings into native collection`)
      setSelectedIds([])
    }
  }, [selectedIds, results, activeCollectionId, addFinding, setSelectedIds])

  const handleSendMessage = useCallback((msg: string) => {
    setMessages(prev => [...prev, { role: 'user', content: msg, timestamp: new Date() }])
    handleSearch(msg) 
  }, [handleSearch])

  const handleFeedback = useCallback((id: string, isPositive: boolean) => {
    sonnerToast.info(isPositive ? "Helix will prioritize similar clinical insights." : "Helix will minimize similar results.")
  }, [])

  const handleSynthesize = useCallback(async () => {
    if (!activeCollection) return
    setIsThinking(true)
    try {
      const response = await synthesizeResearchRoundtable(activeCollection.id, results)
      if (response.success && response.synthesis) {
        setMessages(prev => [...prev, { role: 'agent', content: response.synthesis.summary, timestamp: new Date() }])
        sonnerToast.success("Synthesis complete.")
      }
    } catch (error) {
      sonnerToast.error("Synthesis failed.")
    } finally {
      setIsThinking(false)
    }
  }, [results, activeCollection])

  return (
    <div className="flex h-screen bg-background font-sans selection:bg-primary/20 overflow-hidden">
      {/* 
          THREE-COLUMN WORKBENCH 
          Sources | Insights | Intelligence
      */}

      {/* COLUMN 1: SOURCES (Search & Discovery) */}
      <AnimatePresence mode="popLayout">
        {isSourcesOpen && (
          <motion.div 
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: "400px", opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="border-r border-border bg-muted/5 flex flex-col overflow-hidden relative"
          >
            <div className="p-6 border-b border-border bg-background/50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
                  <Globe className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <h3 className="text-xs font-black uppercase tracking-widest text-foreground">Evidence Search</h3>
                  <p className="text-[9px] font-black uppercase tracking-tighter text-muted-foreground/40">Global Discovery Scout</p>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={toggleSources} className="h-8 w-8 rounded-lg hover:bg-muted/50 transition-colors">
                <PanelLeftClose className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="p-6 border-b border-border bg-background/40 backdrop-blur-sm">
              <Tabs value={sourcesMode} onValueChange={(v) => setSourcesMode(v as any)} className="w-full">
                <TabsList className="grid w-full grid-cols-2 h-9 bg-muted/50 p-1 rounded-xl mb-6">
                  <TabsTrigger value="scout" className="text-[10px] font-black uppercase tracking-widest rounded-lg transition-all data-[state=active]:bg-primary/10 data-[state=active]:text-primary">Global Scout</TabsTrigger>
                  <TabsTrigger value="upload" className="text-[10px] font-black uppercase tracking-widest rounded-lg transition-all data-[state=active]:bg-emerald-500/10 data-[state=active]:text-emerald-500">Local Files</TabsTrigger>
                </TabsList>
                <TabsContent value="scout" className="mt-0 focus-visible:ring-0">
                  <ResearchScouter 
                    onSearch={handleSearch}
                    isSearching={isSearching}
                  />
                </TabsContent>
                <TabsContent value="upload" className="mt-0 focus-visible:ring-0">
                  <FileIngestionZone 
                    notebookId={activeCollection?.id || ""} 
                  />
                </TabsContent>
              </Tabs>
            </div>

            <ScrollArea className="flex-1">
              <div className="px-6 py-8">
                <div className="flex items-center justify-between mb-6 px-2">
                   <h5 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40">Discovery Feed</h5>
                   {results.length > 0 && (
                      <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest bg-emerald-500/5 text-emerald-600 border-emerald-500/20 px-3">
                        {results.length} Found
                      </Badge>
                   )}
                </div>
                <DiscoveryGrid 
                  results={results}
                  collections={collections}
                  isSearching={isSearching}
                  selectedIds={selectedIds}
                  onToggleSelection={toggleSelection}
                  onBulkCollect={handleBulkCollect}
                  onFeedback={(id, pos) => sonnerToast.info(pos ? "Prioritized content" : "Minimized content")}
                  onCollect={async (f, cid) => { 
                    if (cid) await addFinding(cid, f)
                    else if (activeCollectionId) await addFinding(activeCollectionId, f)
                    else setIsNewCollectionDialogOpen(true)
                  }}
                  onNewCollection={() => setIsNewCollectionDialogOpen(true)}
                  onFindingSelect={selectFinding}
                  forcedView="grid"
                  compactView={true}
                />
              </div>
            </ScrollArea>
          </motion.div>
        )}
      </AnimatePresence>

      {!isSourcesOpen && (
        <div className="w-14 border-r border-border bg-muted/5 flex flex-col items-center py-6 gap-6">
          <TooltipProvider>
            <Tooltip>
               <TooltipTrigger asChild>
                 <Button variant="ghost" size="icon" onClick={toggleSources} className="h-10 w-10 rounded-xl hover:bg-primary/5 hover:text-primary transition-all">
                    <PanelLeft className="w-5 h-5" />
                 </Button>
               </TooltipTrigger>
               <TooltipContent side="right">Open Discovery Sidebar</TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <div className="h-px w-8 bg-border" />
          <TooltipProvider>
            <Tooltip>
               <TooltipTrigger asChild>
                 <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl text-muted-foreground hover:text-primary">
                    <Globe className="w-5 h-5" />
                 </Button>
               </TooltipTrigger>
               <TooltipContent side="right">Quick Search</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      )}

      {/* COLUMN 2: INSIGHTS (Synthesis Workbench) */}
      <main className="flex-1 flex flex-col bg-background relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-slate-100/[0.03] dark:bg-grid-slate-700/[0.03] -z-10" />
        
        {/* Workbench Toolbar */}
        <div className="h-16 border-b border-border bg-background/40 backdrop-blur-md px-6 flex items-center justify-between">
          <div className="flex items-center gap-6">
             <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
                  <Layers className="w-4 h-4 text-white" />
                </div>
                <h2 className="text-sm font-black uppercase tracking-widest text-foreground">Synthesis Workbench</h2>
             </div>
             
             {/* Collection Switcher */}
             <div className="flex items-center gap-3 pl-6 border-l border-border">
                <span className="text-[10px] font-black uppercase tracking-tighter text-muted-foreground/40">Active Territory:</span>
                <select 
                  className={cn(
                    "bg-transparent text-xs font-black uppercase tracking-widest outline-none cursor-pointer hover:text-primary transition-colors",
                    activeCollectionId ? "text-primary" : "text-muted-foreground/40"
                  )}
                  value={activeCollectionId || ""}
                  onChange={(e) => {
                    if (e.target.value === "new") {
                      setIsNewCollectionDialogOpen(true)
                    } else if (e.target.value !== "") {
                      setActiveCollection(e.target.value)
                    }
                  }}
                >
                  <option value="" disabled className="bg-background text-muted-foreground/40 font-black">--- Select Collection ---</option>
                  {collections.map(c => (
                    <option key={c.id} value={c.id} className="bg-background text-foreground font-black">{c.name.toUpperCase()}</option>
                  ))}
                  <option value="new" className="bg-background text-primary font-black">+ NEW TERRITORY</option>
                </select>
                {isLoading && <Loader2 className="w-3 h-3 animate-spin text-primary/60" />}
             </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center bg-muted/60 p-1 rounded-xl border border-border/50">
               <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setWorkbenchView('grid')}
                className={cn(
                  "h-8 px-4 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all",
                  workbenchView === 'grid' ? "bg-background text-primary shadow-sm" : "text-muted-foreground/50"
                )}
               >
                 Grid View
               </Button>
               <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setWorkbenchView('graph')}
                className={cn(
                  "h-8 px-4 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all",
                  workbenchView === 'graph' ? "bg-background text-primary shadow-sm" : "text-muted-foreground/50"
                )}
               >
                 KT View
               </Button>
            </div>

            <div className="h-4 w-px bg-border mx-2" />

            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleSynthesize}
              disabled={!activeCollectionId || isThinking}
              className="h-9 rounded-xl font-black text-[9px] uppercase tracking-widest px-6 border-primary/20 bg-primary/5 text-primary hover:bg-primary/10 hover:text-primary shadow-sm transition-all active:scale-95"
            >
              {isThinking ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" /> Analyzing...
                </>
              ) : (
                <>
                  <BrainCircuit className="w-3.5 h-3.5 mr-2" /> Meta-Synthesis
                </>
              )}
            </Button>
            
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className={cn("h-9 w-9 rounded-xl", focusMode === 'immersion' && "bg-primary/5 text-primary")}
                    onClick={() => setFocusMode(focusMode === 'immersion' ? 'standard' : 'immersion')}
                  >
                    <Layout className="w-4 h-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Focus Mode</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>

        {/* Workbench Content */}
        <ScrollArea className="flex-1">
          <div className="p-12 max-w-6xl mx-auto">
            {activeCollection ? (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-12"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                       <h1 className="text-4xl font-black tracking-tight text-foreground uppercase">{activeCollection.name}</h1>
                       <div className="flex items-center gap-3">
                          <TrendingUp className="w-3.5 h-3.5 text-primary/60" />
                          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40">Native Local Persisted Territory</span>
                       </div>
                    </div>
                    <Badge variant="outline" className="rounded-xl py-2 px-6 font-mono text-[10px] tracking-widest border-primary/20 text-primary bg-primary/5 shadow-premium">
                      {activeCollection.findings?.length || 0} EVIDENCE NODES
                    </Badge>
                  </div>
                  <p className="text-muted-foreground text-sm max-w-3xl leading-relaxed italic border-l-2 border-primary/20 pl-6 py-2">
                    {activeCollection.description || "Synthesizing multi-source evidence into a cohesive clinical strategy. Optimized for high-density analysis and therapeutic discovery."}
                  </p>
                </div>

                <AnimatePresence mode="wait">
                  {workbenchView === 'graph' ? (
                    <motion.div 
                      key="graph"
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="h-[600px] w-full bg-card/50 border border-border/80 rounded-[3rem] overflow-hidden shadow-premium backdrop-blur-sm relative group"
                    >
                      <div className="absolute top-6 left-6 z-10 flex items-center gap-3 bg-background/80 backdrop-blur-md px-4 py-2 rounded-2xl border border-border/50 text-[9px] font-black uppercase tracking-widest text-primary shadow-sm">
                        <Network className="w-3 h-3" />
                        Knowledge Topology Explorer
                      </div>
                      {activeCollection.findings && activeCollection.findings.length > 0 ? (
                        <div className="w-full h-full p-4">
                          <DiscoveryGrid 
                            results={activeCollection.findings}
                            collections={collections}
                            isSearching={false}
                            selectedIds={[]}
                            onToggleSelection={() => {}}
                            onBulkCollect={() => {}}
                            onFeedback={() => {}}
                            onCollect={async () => {}}
                            onNewCollection={() => {}}
                            onFindingSelect={selectFinding}
                            forcedView="graph"
                          />
                        </div>
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center space-y-4 opacity-20">
                           <Network className="w-12 h-12" />
                           <p className="text-[10px] font-black uppercase tracking-widest">Insufficient evidence nodes for topology map</p>
                        </div>
                      )}
                    </motion.div>
                  ) : (
                    <motion.div 
                      key="grid"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6 pb-20"
                    >
                      {activeCollection.findings?.map((f: FindingCard) => (
                        <motion.div 
                            key={f.id}
                            layoutId={f.id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="group bg-card border border-border/60 rounded-[2.5rem] p-10 hover:border-primary/40 hover:bg-muted/5 transition-all cursor-pointer relative overflow-hidden shadow-sm hover:shadow-premium active:scale-[0.99]"
                            onClick={() => selectFinding(f)}
                        >
                            <div className="absolute top-8 right-8 w-10 h-10 rounded-full bg-primary/5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all border border-primary/10">
                              <Plus className="w-5 h-5 text-primary rotate-45" />
                            </div>
                            
                            {f.relevance > 0.9 && (
                              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-3xl opacity-50 rounded-full pointer-events-none" />
                            )}

                            <div className="flex items-center gap-3 mb-6">
                              <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20">
                                  <FlaskConical className="w-5 h-5 text-primary" />
                              </div>
                              <div className="space-y-0.5">
                                 <h5 className="text-[10px] font-black uppercase tracking-widest text-primary/60">{f.type || 'Finding'}</h5>
                                 <p className="text-[9px] font-mono text-muted-foreground/40 uppercase font-black">{f.source} • {f.year || '2024'}</p>
                              </div>
                            </div>
                            
                            <h4 className="font-black text-xl mb-6 group-hover:text-primary transition-colors leading-tight">{f.title}</h4>
                            <p className="text-[13px] text-muted-foreground/70 line-clamp-4 leading-relaxed font-medium mb-8">
                              {f.findings}
                            </p>
                            
                            <div className="flex flex-wrap gap-2 mb-8">
                              {f.entities?.slice(0, 3).map(entity => (
                                <span key={entity} className="text-[9px] font-black uppercase px-3 py-1 rounded-xl bg-muted border border-border/50 text-muted-foreground/60 transition-colors group-hover:bg-primary/5 group-hover:text-primary">
                                  {entity}
                                </span>
                              ))}
                            </div>

                            <div className="pt-8 border-t border-border/50 flex items-center justify-between">
                               <div className="flex items-center gap-4">
                                  <div className="flex items-center gap-1.5">
                                     <div className="w-2 hs-2 rounded-full bg-primary" />
                                     <span className="text-[10px] font-black text-primary uppercase">{Math.round(f.relevance * 100)}% Match</span>
                                  </div>
                               </div>
                               <Button variant="ghost" size="sm" className="h-8 text-[10px] font-black uppercase tracking-widest px-4 rounded-xl text-primary/40 hover:text-primary hover:bg-primary/5 transition-all">
                                  Expand Intelligence
                               </Button>
                            </div>
                        </motion.div>
                      ))}
                      
                      {/* Empty State / Add Action */}
                      {(!activeCollection.findings || activeCollection.findings.length === 0) && (
                        <div className="col-span-full py-32 flex flex-col items-center justify-center border-2 border-dashed border-border/60 rounded-[4rem] bg-muted/5 space-y-8 group hover:bg-muted/10 transition-all">
                            <div className="relative">
                               <div className="absolute inset-0 bg-primary/20 blur-[60px] opacity-0 group-hover:opacity-100 transition-opacity" />
                               <div className="relative p-10 bg-background rounded-[2.5rem] border border-border shadow-xl">
                                  <Layers className="w-12 h-12 text-muted-foreground/20 group-hover:text-primary/40 transition-colors" />
                               </div>
                            </div>
                            <div className="space-y-3 text-center px-10">
                               <h3 className="text-xl font-bold tracking-tight">Active territory empty</h3>
                               <p className="text-xs font-medium text-muted-foreground/60 max-w-xs uppercase tracking-widest leading-relaxed">Gather evidence from the discovery scout to begin meta-synthesis</p>
                            </div>
                            <Button 
                              variant="outline" 
                              onClick={toggleSources}
                              className="rounded-2xl px-10 h-12 border-primary/20 text-primary font-black uppercase tracking-widest text-[10px] shadow-sm hover:bg-primary/5"
                            >
                               Start Discovery Scouts
                            </Button>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ) : (
              <div className="h-[70vh] flex flex-col items-center justify-center text-center space-y-8">
                <div className="relative">
                  <div className="absolute inset-0 bg-primary/20 blur-[100px] animate-pulse rounded-full" />
                  <div className="relative w-24 h-24 bg-background border border-border rounded-[2.5rem] flex items-center justify-center shadow-xl">
                    <Workflow className="w-10 h-10 text-primary" />
                  </div>
                </div>
                <div className="space-y-3 max-w-sm">
                  <h3 className="text-2xl font-black tracking-tighter">Initialize Your Workbench</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Start a native research pilot with 0ms persistence. Select an existing collection or create a new synthesis territory.
                  </p>
                </div>
                <div className="flex items-center gap-4">
                   <Button 
                    onClick={() => setIsNewCollectionDialogOpen(true)}
                    className="rounded-2xl px-10 h-14 bg-primary text-white font-black uppercase tracking-widest text-[10px] shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
                  >
                    <Plus className="w-4 h-4 mr-2" /> New Territory
                  </Button>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
      </main>

      {/* COLUMN 3: INTELLIGENCE (Agent & Chat) */}
      <AnimatePresence mode="popLayout">
        {isChatOpen && (
          <motion.div 
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: "450px", opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="border-l border-border bg-card flex flex-col overflow-hidden"
          >
            <div className="p-6 border-b border-border bg-background/50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-primary" />
                <h3 className="text-sm font-bold tracking-tight">Intelligence</h3>
              </div>
              <Button variant="ghost" size="icon" onClick={toggleChat} className="h-8 w-8 rounded-lg">
                <PanelRightClose className="w-4 h-4" />
              </Button>
            </div>

            <div className="flex-1 overflow-hidden">
               <SidebarScout 
                  isOpen={true} 
                  onToggleSidebar={toggleChat}
                  onSendMessage={handleSendMessage}
                  messages={messages}
                  isThinking={isThinking}
                  collections={collections}
                  activeCollectionId={activeCollectionId}
                  onSelectCollection={setActiveCollection}
                  onNewCollection={() => setIsNewCollectionDialogOpen(true)}
                  inlineMode={true}
                />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!isChatOpen && (
        <div className="w-12 border-l border-border bg-card flex flex-col items-center py-4 gap-4">
          <Button variant="ghost" size="icon" onClick={toggleChat} className="h-8 w-8 rounded-lg">
            <PanelRight className="w-4 h-4" />
          </Button>
          <div className="h-px w-6 bg-border" />
          <TooltipProvider>
            <Tooltip>
               <TooltipTrigger asChild>
                 <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-muted-foreground hover:text-primary">
                    <BrainCircuit className="w-4 h-4" />
                 </Button>
               </TooltipTrigger>
               <TooltipContent side="left">Synthesized Knowledge</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      )}

      {/* MODALS */}
      <Dialog open={isNewCollectionDialogOpen} onOpenChange={setIsNewCollectionDialogOpen}>
          <DialogContent className="sm:max-w-md bg-background border-border rounded-[2.5rem] p-10 shadow-2xl">
              <DialogHeader>
                  <DialogTitle className="text-2xl font-black tracking-tight">Initialize Research Territory</DialogTitle>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 py-1">Native Pilot Synthesis Workspace</p>
              </DialogHeader>
              <div className="space-y-6 pt-6">
                  <div className="space-y-3">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 px-1">Collection Name</Label>
                      <Input 
                          placeholder="e.g., ADMET Toxicity Leads 2024" 
                          value={newCollectionName}
                          onChange={(e) => setNewCollectionName(e.target.value)}
                          className="rounded-2xl border-border bg-muted/20 h-16 px-6 text-sm font-medium focus-visible:ring-primary/20 transition-all"
                      />
                  </div>
                  <div className="space-y-3">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 px-1">Scope & Context (Optional)</Label>
                      <Input 
                          placeholder="Specify synthesis goals or research pillars..." 
                          value={newCollectionDescription}
                          onChange={(e) => setNewCollectionDescription(e.target.value)}
                          className="rounded-2xl border-border bg-muted/20 h-16 px-6 text-sm font-medium focus-visible:ring-primary/20 transition-all"
                      />
                  </div>
              </div>
              <DialogFooter className="pt-10 flex flex-col sm:flex-row gap-3">
                  <Button 
                      variant="ghost"
                      onClick={() => setIsNewCollectionDialogOpen(false)}
                      className="rounded-2xl h-12 text-[10px] font-black uppercase tracking-widest"
                  >
                    Cancel
                  </Button>
                  <Button 
                      onClick={() => {
                        createCollection(newCollectionName, newCollectionDescription)
                        setIsNewCollectionDialogOpen(false)
                        setNewCollectionName("")
                        setNewCollectionDescription("")
                      }}
                      className="bg-primary hover:bg-primary/90 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] px-8 h-12 flex-1 transition-all active:scale-95 shadow-lg shadow-primary/20"
                  >
                      Initialize
                  </Button>
              </DialogFooter>
          </DialogContent>
      </Dialog>

      <FindingDetailDialog 
        finding={selectedFinding}
        isOpen={!!selectedFinding}
        onClose={closeFindingDetail}
        onCollect={async (f: FindingCard, cid?: string) => {
          const targetCid = cid || activeCollectionId
          if (targetCid) {
            await addFinding(targetCid, f)
          } else {
            setIsNewCollectionDialogOpen(true)
          }
        }}
        isFetchingDetails={isFetchingDetails}
        fullContent={fullContent}
      />
    </div>
  )
}
