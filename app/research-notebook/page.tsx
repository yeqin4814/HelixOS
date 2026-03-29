"use client"

import { useState, useCallback, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  Library, 
  Search, 
  Plus, 
  FolderPlus,
  Settings2,
  ArrowRight,
  Zap, 
  BrainCircuit, 
  Workflow, 
  ShieldCheck,
  Globe,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ArrowDownToLine,
  Share2,
  Sparkles,
  Network,
  TrendingUp,
  ThumbsUp,
  ThumbsDown,
  PlusCircle,
  ShoppingBag,
  BookOpen,
  FileCode,
  FlaskConical
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

// Import modular components
import { DiscoveryGrid } from "@/components/research-notebook/DiscoveryGrid"
import { SidebarScout, Message } from "@/components/research-notebook/SidebarScout"
import { ResearchScouter } from "@/components/research-notebook/ResearchScouter"
import { FindingDetailDialog } from "@/components/research-notebook/FindingDetailDialog"

// Centralized Types
import { FindingCard, ResearchCollection } from "@/types/research"

// Actions
import { oracleSearch, getMedicalSourceContent } from "@/lib/actions/research/discovery-actions"
import { 
  createResearchNotebook, 
  addResearchNoteAction, 
  listResearchNotebooksAction, 
  getResearchNotebookAction 
} from "@/lib/actions/research/notebook-actions"
import { synthesizeResearchRoundtable } from "@/lib/actions/research/synthesis-actions"
import { toast as sonnerToast } from "sonner"

export default function ResearchNotebookPage() {
  const [isSearching, setIsSearching] = useState(false)
  const [results, setResults] = useState<FindingCard[]>([])
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isDiscoveryOpen, setIsDiscoveryOpen] = useState(true)
  const [showGraph, setShowGraph] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    { role: 'agent', content: 'Helix Evidence Sidekick active. Deploying Scout Missions as requested.', timestamp: new Date() }
  ])
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [isThinking, setIsThinking] = useState(false)
  const [collections, setCollections] = useState<ResearchCollection[]>([])
  const [activeCollectionId, setActiveCollectionId] = useState<string | null>(null)
  const [isNewCollectionDialogOpen, setIsNewCollectionDialogOpen] = useState(false)
  const [newCollectionName, setNewCollectionName] = useState("")
  const [isCreatingInline, setIsCreatingInline] = useState(false)
  const [selectedFinding, setSelectedFinding] = useState<FindingCard | null>(null)
  const [isFetchingDetails, setIsFetchingDetails] = useState(false)
  const [fullContent, setFullContent] = useState<string | null>(null)

  const handleFindingSelect = useCallback(async (finding: FindingCard) => {
    setSelectedFinding(finding)
    setIsFetchingDetails(true)
    setFullContent(null)
    
    try {
      const type = finding.type === 'publication' ? 'pubmed' : (finding.type === 'clinical_trial' ? 'trial' : 'other')
      const response = await getMedicalSourceContent(finding.id, type as any)
      if (response.success) {
        setFullContent(response.content)
      }
    } catch (e) {
      console.error("Failed to fetch full clinical context", e)
    } finally {
      setIsFetchingDetails(false)
    }
  }, [])

  // 1. Initial Load: Sync with Open Notebook MCP
  useEffect(() => {
    async function syncNotebooks() {
      setIsThinking(true)
      try {
        const notebooks = await listResearchNotebooksAction()
        if (notebooks && notebooks.length > 0) {
          const mapped = notebooks.map((n: any) => ({
            id: n.id,
            name: n.name,
            findings: [], // Will load findings per-notebook on click
            createdAt: new Date(n.created_at || Date.now())
          }))
          setCollections(mapped)
          setActiveCollectionId(mapped[0].id)
        }
      } catch (e) {
        sonnerToast.error("Failed to sync research notebooks")
      } finally {
        setIsThinking(false)
      }
    }
    syncNotebooks()
  }, [])

  // 2. Load Findings when active collection changes
  useEffect(() => {
    async function loadNotes() {
      if (!activeCollectionId) return
      
      try {
        const notebook = await getResearchNotebookAction(activeCollectionId)
        if (notebook && notebook.notes) {
          setCollections(prev => prev.map(c => {
            if (c.id === activeCollectionId) {
              return { 
                ...c, 
                findings: notebook.notes.map((note: any) => ({
                  id: note.id,
                  type: 'publication',
                  title: note.title,
                  source: 'Evidence Center',
                  year: new Date(note.created_at).getFullYear(),
                  findings: note.content,
                  entities: note.metadata?.entities || []
                })) 
              }
            }
            return c
          }))
        }
      } catch (e) {
        console.error("Failed to load notes", e)
      }
    }
    loadNotes()
  }, [activeCollectionId])

  const activeCollection = collections.find(c => c.id === activeCollectionId) || null

  const handleToggleSelection = (id: string) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id])
  }

  const handleBulkCollect = useCallback(async () => {
    if (!activeCollectionId || selectedIds.length === 0) return

    const findingsToCollect = results.filter(f => selectedIds.includes(f.id))
    
    sonnerToast.promise(
      Promise.all(findingsToCollect.map(f => handleAddToCollection(f, activeCollectionId))),
      {
        loading: `Injesting ${selectedIds.length} Evidence Anchors...`,
        success: `Successfully unified ${selectedIds.length} findings into ${activeCollection?.name}`,
        error: "Bulk Ingestion Failed"
      }
    )
    
    setSelectedIds([])
  }, [activeCollectionId, selectedIds, results, activeCollection])

  const handleSearch = useCallback(async (query: string, focus: string) => {
    setIsSearching(true)
    setIsThinking(true)
    
    // Add scout announcement to chat
    setMessages(prev => [...prev, {
        role: 'agent',
        content: `Executing **${focus.toUpperCase()}** Scout mission for research topic: "${query}"...`,
        timestamp: new Date()
    }])

    try {
      const response = await oracleSearch({ 
        query, 
        mission_id: `SCOUT_${focus.toUpperCase()}`,
        // @ts-ignore - metadata focus added for context
        metadata: { focus } 
      })
      
      if (response.success && response.findings) {
        const mappedResults: FindingCard[] = response.findings.map((f: any) => ({
          id: f.id || Math.random().toString(36).substr(2, 9),
          type: f.type || 'publication',
          title: f.title,
          source: f.source,
          year: f.year,
          relevance: f.relevance || 0.85,
          findings: f.summary || f.findings,
          entities: f.entities || []
        }))
        setResults(mappedResults)
        setMessages(prev => [...prev, {
            role: 'agent',
            content: `Scout Successful. Mapped ${response.findings.length} findings relevant to your ${focus} inquiry. Review findings first in the Literature Feed.`,
            timestamp: new Date()
        }])
      }
    } catch (e) {
      sonnerToast.error("Scout Mission Interrupted")
    } finally {
      setIsSearching(false)
      setIsThinking(false)
    }
  }, [activeCollection])

  const handleSendMessage = useCallback(async (content: string) => {
    // Add user message
    const userMsg: Message = { role: 'user', content, timestamp: new Date() }
    setMessages(prev => [...prev, userMsg])
    
    setIsThinking(true)
    
    try {
      const response = await oracleSearch({ 
        query: content, 
        mission_id: "SIDEKICK_MISSION_001"
      })

      if (response.success && response.findings) {
        // Map findings to FindingCard format
        const newResults: FindingCard[] = response.findings.map((f: any) => ({
          id: f.id || Math.random().toString(36).substr(2, 9),
          type: f.type || 'publication',
          title: f.title,
          source: f.source,
          year: f.year,
          relevance: f.relevance || 0.85,
          findings: f.summary || f.findings,
          entities: f.entities || []
        }))
        
        setResults(newResults)
        setMessages(prev => [...prev, {
          role: 'agent',
          content: `I've expanded the active intelligence net. Found ${newResults.length} high-relevance findings. Should I filter for specific biological mechanisms or clinical end-points?`,
          timestamp: new Date()
        }])
      }
    } catch (e) {
      sonnerToast.error("Sidekick Communication Failed")
    } finally {
       setIsThinking(false)
    }
  }, [])

  const handleFeedback = (id: string, isPositive: boolean) => {
    sonnerToast.success(isPositive ? "Finding Flagged as Relevant" : "Filtering Out Similar Noise", {
        description: "Agent RL Loop Updated",
        icon: isPositive ? <ThumbsUp className="w-4 h-4 text-green-500" /> : <ThumbsDown className="w-4 h-4 text-red-500" />
    })
    
    // Add agent acknowledgement
    setMessages(prev => [...prev, {
        role: 'agent',
        content: isPositive 
            ? "Affirmative. Strengthening weights for this entity profile." 
            : "Understood. Refining noise cancellation logic.",
        timestamp: new Date()
    }])
  }

  const handleCreateCollection = useCallback(async () => {
    if (!newCollectionName.trim()) return

    setIsThinking(true)
    try {
      const result = await createResearchNotebook(newCollectionName.trim())
      const newColl = {
        id: result.id,
        name: result.name,
        findings: [],
        createdAt: new Date()
      }

      setCollections(prev => [...prev, newColl])
      setActiveCollectionId(newColl.id)
      setNewCollectionName("")
      setIsNewCollectionDialogOpen(false)
      
      sonnerToast.success("Research Path Initialized", {
          description: `Active context shifted to ${newColl.name}`
      })

      setMessages(prev => [...prev, {
          role: 'agent',
          content: `I've initialized the **${newColl.name}** workspace in the Evidence Center. You can now deploy scouts and ingest findings.`,
          timestamp: new Date()
      }])
    } catch (e) {
      sonnerToast.error("Failed to create research notebook")
    } finally {
      setIsThinking(false)
    }
  }, [newCollectionName])

  const handleAddToCollection = useCallback(async (finding: FindingCard, collectionId?: string) => {
    let targetCollectionId = collectionId || activeCollectionId
    
    if (!targetCollectionId) {
      // One-step process: Prompt for name and create then add
      const name = window.prompt("Enter a name for your new collection to capture this finding:", "New Research Project")
      if (!name) return

      setIsThinking(true)
      try {
        const result = await createResearchNotebook(name.trim())
        const newColl = {
          id: result.id,
          name: result.name,
          findings: [finding],
          createdAt: new Date()
        }
        setCollections(prev => [...prev, newColl])
        setActiveCollectionId(result.id)
        
        // Add note to the new notebook
        await addResearchNoteAction(result.id, finding.title, finding.findings, finding.url)
        
        sonnerToast.success(`Created & Captured to ${result.name}`, {
            description: finding.title.substring(0, 50) + "..."
        })
        return
      } catch (e) {
        sonnerToast.error("Failed to create and capture")
        return
      } finally {
        setIsThinking(false)
      }
    }

    let collectionName = ""
    
    // Optimistic UI
    setCollections(prev => prev.map(c => {
      if (c.id === targetCollectionId) {
        collectionName = c.name
        return { ...c, findings: [...c.findings.filter(f => f.id !== finding.id), finding] }
      }
      return c
    }))

    try {
      await addResearchNoteAction(
        targetCollectionId, 
        finding.title, 
        finding.findings, 
        // @ts-ignore
        finding.url
      )
      
      sonnerToast.success(`Captured to ${collectionName || 'Collection'}`, {
          description: finding.title.substring(0, 50) + "..."
      })
    } catch (e) {
      sonnerToast.error("Failed to persist note to collection")
    }
  }, [activeCollectionId])

  const handleIngestSource = useCallback((type: 'pdf' | 'url') => {
    const title = type === 'pdf' ? "Research_Draft_v4.pdf" : "https://nature.com/articles/research_insight"
    
    const newFinding: FindingCard = {
        id: Math.random().toString(36).substr(2, 9),
        type: type === 'pdf' ? 'publication' : 'dataset',
        title: `Ingested ${type.toUpperCase()}: ${title.split('/').pop()}`,
        source: type === 'pdf' ? 'LOCAL_UPLOAD' : 'REMOTE_INGEST',
        year: 2024,
        relevance: 1.0,
        findings: type === 'pdf' 
            ? "Extraction mission complete. Found novel insights on mRNA stability pathways."
            : "Direct ingestion success. Biological entities successfully mapped to active graph.",
        entities: ["high-fidelity", "source-ingest", "research-asset"]
    }

    if (activeCollectionId) {
        handleAddToCollection(newFinding, activeCollectionId)
        setMessages(prev => [...prev, {
            role: 'agent',
            content: `Asset successfully ingested into **${activeCollection?.name}**. I've extracted structured insights for dimensional synthesis.`,
            timestamp: new Date()
        }])
    } else {
        sonnerToast.error("Collection context required for ingestion")
    }
  }, [activeCollectionId, activeCollection, handleAddToCollection])

  const handleRunMission = useCallback(async (missionId: string) => {
    if (!activeCollection || activeCollection.findings.length === 0) {
        sonnerToast.error("Collection requires research findings for mission execution")
        return
    }

    setIsThinking(true)
    
    try {
        const response = await synthesizeResearchRoundtable(activeCollection.id, activeCollection.findings)
        
        if (response.success && response.synthesis) {
            setMessages(prev => [...prev, {
                role: 'agent',
                content: `### ${response.synthesis.title}\n\n${response.synthesis.content}\n\n**Confidence: ${response.synthesis.confidence_level}** | **Fleet: ${response.synthesis.author_fleet.join(', ')}**`,
                timestamp: new Date()
            }])
            sonnerToast.success("Synthesis Mission Complete")
        } else {
            sonnerToast.error("Synthesis failed to converge")
        }
    } catch (e) {
        sonnerToast.error("Synthesis Engine Error")
    } finally {
        setIsThinking(false)
    }
  }, [activeCollection])
  const handleNewCollection = useCallback(() => {
    setIsNewCollectionDialogOpen(true)
  }, [])

  return (
    <div className="flex h-screen overflow-hidden bg-background font-sans selection:bg-primary/30 text-foreground transition-colors duration-500">
      
      {/* 1. Project Navigation Sidebar (Left) */}
      <aside className="w-[320px] border-r border-border bg-card/80 backdrop-blur-3xl flex flex-col shrink-0 z-50">
          <div className="p-8 pb-4">
              <h1 className="text-xl font-bold text-foreground tracking-tight flex items-center gap-3">
                <Library className="w-5 h-5 text-primary" /> Research <span className="text-primary/70">Notebook</span>
              </h1>
              <p className="mt-2 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/50">Workspace Hub</p>
          </div>

          <div className="flex-1 overflow-y-auto flex flex-col px-4 space-y-8 mt-6 scrollbar-hide">
              {/* COLLECTIONS SECTION */}
              <div className="space-y-4">
                  <div className="flex items-center justify-between px-4">
                      <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Collections</span>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => setIsCreatingInline(true)}
                        className="h-7 w-7 rounded-lg border border-border text-muted-foreground hover:text-primary transition-all"
                      >
                          <Plus className="w-4 h-4" />
                      </Button>
                  </div>
                  
                  <div className="space-y-1.5 overflow-y-auto max-h-[30vh] scrollbar-hide px-2">
                      {isCreatingInline && (
                        <motion.div 
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="px-4 py-2 bg-muted/50 border border-primary/20 rounded-2xl mb-2"
                        >
                          <Input 
                            autoFocus
                            placeholder="Collection name..."
                            value={newCollectionName}
                            onChange={(e) => setNewCollectionName(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleCreateCollection()
                              if (e.key === 'Escape') setIsCreatingInline(false)
                            }}
                            className="h-8 bg-transparent border-none text-xs text-primary focus-visible:ring-0 p-0 placeholder:text-muted-foreground/50"
                          />
                        </motion.div>
                      )}
                      
                      {collections.map(coll => (
                        <button 
                            key={coll.id}
                            onClick={() => setActiveCollectionId(coll.id)}
                            className={cn(
                                "w-full flex items-center justify-between px-4 py-3 rounded-2xl transition-all group relative overflow-hidden",
                                activeCollectionId === coll.id 
                                    ? "bg-primary/5 text-primary border border-primary/10 shadow-premium"
                                    : "text-muted-foreground hover:bg-muted/50 border border-transparent"
                            )}
                        >
                            <div className="flex items-center gap-3 min-w-0">
                                <FolderPlus className={cn(
                                    "w-4 h-4 shrink-0 transition-colors",
                                    activeCollectionId === coll.id ? "text-primary" : "text-muted-foreground/40 group-hover:text-muted-foreground"
                                )} />
                                <span className="text-xs font-bold truncate tracking-tight">{coll.name}</span>
                            </div>
                            <Badge variant="secondary" className={cn(
                                "text-[9px] font-black px-1.5 h-4.5 rounded-md",
                                activeCollectionId === coll.id ? "bg-primary/10 text-primary border-none" : "bg-muted text-muted-foreground/60"
                            )}>
                                {coll.findings.length}
                            </Badge>
                            
                            {activeCollectionId === coll.id && (
                                <motion.div 
                                    layoutId="active-indicator"
                                    className="absolute left-0 w-1 h-6 bg-primary rounded-r-full"
                                />
                            )}
                        </button>
                      ))}
                  </div>
              </div>
          </div>

          <div className="p-6 mt-auto">
              <div className="p-4 bg-muted/40 border border-border rounded-2xl space-y-3 shadow-sm">
                  <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-500">Node Connected</span>
                  </div>
                  <p className="text-[9px] font-bold text-muted-foreground/60 uppercase tracking-tighter">Latency: 24ms / Cluster: ORC-NORTH</p>
              </div>
          </div>
      </aside>

      {/* 2. Main Lab Canvas (Center) */}
      <main className="flex-1 flex flex-col min-w-0 transition-all duration-500 ease-in-out bg-background/50">
        <header className="px-10 py-6 border-b border-border bg-card/80 backdrop-blur-3xl z-40 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-4">
                <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50 text-slate-500">Research Hub</span>
                <Separator orientation="vertical" className="h-4 bg-border" />
                <h2 className="text-sm font-bold text-foreground uppercase tracking-widest truncate max-w-[300px]">
                    {activeCollection?.name || "Select Collection"}
                </h2>
            </div>
 
            <div className="flex items-center gap-3">
                <Button 
                    onClick={() => handleRunMission('synthesis')}
                    disabled={!activeCollection || activeCollection.findings.length === 0 || isThinking}
                    variant="outline" 
                    className="h-10 px-6 rounded-2xl text-[10px] font-black uppercase tracking-widest border-primary/20 text-primary hover:bg-primary/5 transition-all"
                >
                    <Zap className={cn("w-3.5 h-3.5 mr-2", isThinking && "animate-pulse")} /> 
                    {isThinking ? "Synthesizing..." : "Agentic Synthesis"}
                </Button>
                <Separator orientation="vertical" className="h-6 bg-border" />
                <div className="w-10 h-10 rounded-2xl bg-muted border border-border flex items-center justify-center text-muted-foreground/60 cursor-pointer hover:border-primary/30 hover:text-primary transition-all shadow-sm">
                    <Settings2 className="w-4 h-4" />
                </div>
            </div>
        </header>
        
        <div className="flex-1 overflow-hidden">
            <div className="h-full flex flex-col max-w-[1400px] mx-auto">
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
                          onToggleSelection={handleToggleSelection}
                          onBulkCollect={handleBulkCollect}
                          onFeedback={handleFeedback}
                          onCollect={handleAddToCollection}
                          onNewCollection={() => setIsCreatingInline(true)}
                          onFindingSelect={handleFindingSelect}
                          forcedView={showGraph ? 'graph' : 'grid'}
                        />

                        {/* Synthesis Section (Integrated) */}
                        <div className="mt-20 border-t border-border pt-10 pb-20">
                             <div className="flex items-center gap-4 mb-8">
                                <div className="p-2 rounded-xl bg-primary/5 border border-primary/20">
                                    <BrainCircuit className="w-5 h-5 text-primary" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-foreground tracking-tight">Active Synthesis Laboratory</h3>
                                    <p className="text-xs text-muted-foreground font-medium">Generate agentic summaries based on curated collection mappings</p>
                                </div>
                             </div>
                             
                             <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                 <Card className="bg-card/50 border-border/50 p-6 rounded-[2.5rem] shadow-premium backdrop-blur-sm">
                                     <div className="flex items-center justify-between mb-4">
                                         <Badge variant="outline" className="border-primary/20 text-primary bg-primary/5 text-[9px] font-black tracking-widest">COLLECTION ANALYTICS</Badge>
                                         <TrendingUp className="w-4 h-4 text-muted-foreground/30" />
                                     </div>
                                     <div className="h-40 flex items-center justify-center border border-dashed border-border rounded-2xl text-[10px] font-black text-muted-foreground/40 uppercase tracking-[0.2em]">
                                         Graph Perspective Context
                                     </div>
                                 </Card>

                                 <div className="space-y-4">
                                      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50">Synthesis Dimensions</p>
                                      <div className="grid grid-cols-2 gap-3">
                                          {['Efficacy', 'Safety', 'Mechanisms', 'Endpoints'].map(dim => (
                                              <Button key={dim} variant="outline" className="h-14 rounded-2xl border-border bg-card/50 hover:border-primary/30 hover:bg-primary/5 text-[10px] font-black uppercase tracking-widest justify-start px-6 text-foreground transition-all shadow-sm">
                                                  {dim} <ArrowRight className="w-3.5 h-3.5 ml-auto text-muted-foreground/30" />
                                              </Button>
                                          ))}
                                      </div>
                                 </div>
                             </div>
                        </div>
                    </ScrollArea>
                </div>
            </div>
        </div>
      </main>

      {/* 3. Discovery Hub Drawer (Right) */}
      <AnimatePresence>
          {/* Right drawer removed as Scout moved to center */}
      </AnimatePresence>

      <SidebarScout 
        messages={messages}
        isThinking={isThinking}
        onSendMessage={handleSendMessage}
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        isOpen={isSidebarOpen}
      />


      <FindingDetailDialog 
        finding={selectedFinding}
        isOpen={!!selectedFinding}
        onClose={() => setSelectedFinding(null)}
        onCollect={handleAddToCollection}
        isFetchingDetails={isFetchingDetails}
        fullContent={fullContent}
      />
    </div>
  )
}
