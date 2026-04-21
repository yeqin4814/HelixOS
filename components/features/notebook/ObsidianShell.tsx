"use client"

import { useState, useCallback, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import ReactMarkdown from 'react-markdown'
import { 
  X, 
  BrainCircuit, 
  FolderOpen, 
  Search, 
  Network, 
  Settings, 
  ChevronRight, 
  ChevronDown,
  FileText,
  Plus,
  BookOpen,
  Zap,
  Layout,
  Share2,
  Trash2,
  Save,
  Clock,
  Globe
} from "lucide-react"
import { Button } from "@/components/atomic/button"
import { ScrollArea } from "@/components/atomic/scroll-area"
import { Badge } from "@/components/atomic/badge"
import { cn } from "@/lib/utils"
import { ResearchNotebook, WikiSection, FindingCard } from "@/types/research"
import ResearchGraph from "./ResearchGraph"

interface ObsidianShellProps {
  notebooks: ResearchNotebook[]
  activeNotebook: ResearchNotebook | undefined
  activeNotebookId: string | null
  onSelectNotebook: (id: string) => void
  onNewNotebook: () => void
  onUpdateSection: (notebookId: string, section: any) => void
  onDeleteSection: (id: string | string[]) => void
  onSearch: (query: string) => Promise<void>
  onSynthesize: (prompt: string) => Promise<void>
  onIdeate: () => Promise<void>
  onAddNote: (content: string) => Promise<void>
  onRemoveSource: (id: string, type: 'finding' | 'note') => Promise<void>
  isThinking: boolean
  isSearching: boolean
  searchResults: FindingCard[]
  graphData: { nodes: any[], links: any[] }
}

/**
 * ObsidianShell: High-Fidelity 3-Pane Research Orchestrator.
 * Fully restored to the clean, minimalist "Discovery Hub" aesthetics.
 */
export function ObsidianShell({
  notebooks,
  activeNotebook,
  activeNotebookId,
  onSelectNotebook,
  onNewNotebook,
  onUpdateSection,
  onDeleteSection,
  onSearch,
  onSynthesize,
  onIdeate,
  onAddNote,
  onRemoveSource,
  isThinking,
  isSearching,
  searchResults,
  graphData
}: ObsidianShellProps) {
  // 1. Layout State
  const [leftPaneOpen, setLeftPaneOpen] = useState(true)
  const [rightPaneOpen, setRightPaneOpen] = useState(true)
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null)
  
  // 2. Computed Content
  const sections = activeNotebook?.wikiSections || []
  const activeSection = useMemo(() => 
    sections.find(s => s.id === activeSectionId) || sections[0]
  , [sections, activeSectionId])

  // 3. Methods
  const handleSectionSelect = (id: string) => {
    setActiveSectionId(id)
  }

  return (
    <div className="flex h-screen w-full bg-background text-foreground overflow-hidden selection:bg-primary/20 selection:text-foreground font-sans antialiased">
      {/* ── RIBBON (Left-most action bar) ── */}
      <aside className="w-14 shrink-0 border-r border-border bg-muted/30 flex flex-col items-center py-4 gap-4 z-50">
        <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20 text-primary mb-2 shadow-sm">
          <Globe className="w-5 h-5" />
        </div>
        
        <div className="flex flex-col gap-3">
          <RibbonButton icon={<FolderOpen className="w-4.5 h-4.5" />} active />
          <RibbonButton icon={<Search className="w-4.5 h-4.5" />} />
          <RibbonButton icon={<Network className="w-4.5 h-4.5" />} />
          <RibbonButton icon={<Zap className="w-4.5 h-4.5" />} onClick={onIdeate} disabled={isThinking} />
        </div>

        <div className="mt-auto flex flex-col gap-3">
          <RibbonButton icon={<Share2 className="w-4.5 h-4.5" />} />
          <RibbonButton icon={<Settings className="w-4.5 h-4.5" />} />
        </div>
      </aside>

      {/* ── LEFT PANE (Folder Explorer) ── */}
      <AnimatePresence initial={false}>
        {leftPaneOpen && (
          <motion.aside 
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 260, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="shrink-0 border-r border-border bg-background flex flex-col z-40"
          >
            <div className="h-12 flex items-center justify-between px-4 border-b border-border">
              <span className="text-[10px] font-black uppercase tracking-[0.15em] text-muted-foreground/60">Research Vault</span>
              <Button variant="ghost" size="icon" className="h-7 w-7 rounded-md hover:bg-accent/10" onClick={onNewNotebook}>
                <Plus className="w-3.5 h-3.5 text-muted-foreground" />
              </Button>
            </div>

            <ScrollArea className="flex-1">
              <div className="p-2 flex flex-col gap-0.5">
                {notebooks.map(nb => (
                  <NotebookItem 
                    key={nb.id} 
                    notebook={nb} 
                    active={nb.id === activeNotebookId}
                    onClick={() => onSelectNotebook(nb.id)}
                  />
                ))}
              </div>
            </ScrollArea>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* ── CENTER PANE (Editor / Main Surface) ── */}
      <main className="flex-1 flex flex-col min-w-0 relative bg-card">
        {/* Pane Header */}
        <header className="h-10 flex items-center justify-between px-4 border-b border-border bg-card/80 backdrop-blur-md">
          <div className="flex items-center gap-3">
             <button onClick={() => setLeftPaneOpen(!leftPaneOpen)} className="p-1 hover:bg-accent/10 rounded text-muted-foreground/40 hover:text-foreground transition-colors">
               <Layout className="w-3.5 h-3.5" />
             </button>
             <div className="flex items-center gap-2 text-[11px] font-semibold text-muted-foreground">
                <FolderOpen className="w-3.5 h-3.5 opacity-40 text-primary" />
                <span>{activeNotebook?.name || "No Vault Selected"}</span>
                <ChevronRight className="w-3 h-3 opacity-20" />
                <span className="text-foreground">{activeSection?.title || "Draft"}</span>
             </div>
          </div>

          <div className="flex items-center gap-3">
             {isThinking && <Badge variant="outline" className="text-[9px] bg-primary/5 border-primary/10 text-primary px-1.5 h-5 leading-none animate-pulse">Librarian Processing...</Badge>}
             <div className="flex items-center gap-1">
                <Button variant="ghost" size="sm" className="h-7 px-2 text-[10px] hover:bg-accent/10 gap-1.5 text-muted-foreground hover:text-foreground font-bold" onClick={() => onSynthesize("Refine this article with evidence.")}>
                  <Zap className="w-3 h-3 text-primary/60" />
                  Compounding
                </Button>
                 <div className="w-px h-3 bg-border mx-1" />
                <button onClick={() => setRightPaneOpen(!rightPaneOpen)} className="p-1 hover:bg-accent/10 rounded text-muted-foreground/40 hover:text-foreground transition-colors">
                  <Layout className="w-3.5 h-3.5 rotate-180" />
                </button>
             </div>
          </div>
        </header>

        {/* Editor Body */}
        <div className="flex-1 overflow-hidden flex flex-col">
          <ScrollArea className="flex-1">
            <div className="max-w-3xl mx-auto py-12 px-10 pb-32">
              {activeSection ? (
                <article className="prose prose-slate max-w-none">
                  <h1 className="text-[42px] font-black tracking-[-0.03em] mb-8 text-foreground leading-[1.1] selection:bg-primary/20">
                    {activeSection.title}
                  </h1>
                  
                  <div className="flex items-center gap-6 mb-12 pb-4 border-b border-border">
                    <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground/50">
                      <Clock className="w-3 h-3" />
                      <span>{new Date().toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-primary/60">
                      <Zap className="w-3 h-3" />
                      <span>{activeSection.confidenceScore || 98}% Confidence</span>
                    </div>
                    <div className="ml-auto flex items-center gap-2">
                       {activeSection.sourceIds?.map(sid => (
                          <Badge key={sid} variant="secondary" className="text-[9px] h-4.5 px-1.5 bg-muted text-muted-foreground border-none">#{sid.slice(0,6)}</Badge>
                       ))}
                    </div>
                  </div>

                  <div className="text-[18px] leading-[1.7] text-muted-foreground font-serif space-y-6 selection:bg-primary/20">
                    <div className="prose prose-slate max-w-none prose-headings:text-foreground prose-p:text-muted-foreground prose-a:text-primary prose-strong:text-foreground">
                      <ReactMarkdown 
                        components={{
                          p: ({children}) => {
                            // Extract text content recursively if children is not a string
                            const getTextContent = (node: any): string => {
                              if (typeof node === 'string') return node
                              if (Array.isArray(node)) return node.map(getTextContent).join('')
                              if (node?.props?.children) return getTextContent(node.props.children)
                              return ""
                            }
                            
                            const content = getTextContent(children)
                            const parts = content.split(/(\[\[[^\]]+\]\])/g)
                            return (
                              <p>
                                {parts.map((part, i) => {
                                  if (part.startsWith('[[') && part.endsWith(']]')) {
                                    const title = part.slice(2, -2)
                                    return (
                                      <span 
                                        key={i} 
                                        onClick={() => {
                                          const target = sections.find(s => s.title.toLowerCase() === title.toLowerCase())
                                          if (target) handleSectionSelect(target.id)
                                        }}
                                        className="text-primary cursor-pointer hover:underline decoration-primary/30 underline-offset-4 font-black"
                                      >
                                        {title}
                                      </span>
                                    )
                                  }
                                  return part
                                })}
                              </p>
                            )
                          }
                        }}
                      >
                        {activeSection.content}
                      </ReactMarkdown>
                    </div>
                  </div>

                  {/* Footnotes / Semantic Leads */}
                  <div className="mt-24 pt-12 border-t border-border">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.25em] text-muted-foreground/30 mb-8 flex items-center gap-4">
                      Semantic Neighborhood Graph
                      <span className="flex-1 h-px bg-border" />
                    </h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {sections.filter(s => s.id !== activeSection.id).slice(0, 4).map(s => (
                        <div key={s.id} onClick={() => handleSectionSelect(s.id)} className="p-5 rounded-lg bg-muted/50 border border-border hover:border-primary/40 hover:bg-card transition-all group cursor-pointer shadow-sm hover:shadow-md">
                          <div className="flex items-center gap-3 mb-2">
                             <div className="w-2 h-2 rounded-full bg-primary/20 group-hover:bg-primary transition-colors" />
                             <span className="text-xs font-black text-muted-foreground group-hover:text-foreground transition-colors truncate">{s.title}</span>
                          </div>
                          <p className="text-[10px] text-muted-foreground/60 line-clamp-2 leading-relaxed italic">Latent relationship detected via Wiki Mason engine...</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </article>
              ) : (
                <div className="flex flex-col items-center justify-center h-[60vh] opacity-20 text-muted-foreground">
                  <FileText className="w-16 h-16 mb-4 stroke-[1px]" />
                  <p className="text-xs font-black tracking-[0.3em] uppercase">Select Wiki Entity to Begin</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
      </main>

      {/* ── RIGHT PANE (Inspector / Intelligence) ── */}
      <AnimatePresence initial={false}>
        {rightPaneOpen && (
          <motion.aside 
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 320, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="shrink-0 border-l border-border bg-background flex flex-col z-40"
          >
             <div className="h-12 flex items-center justify-between px-4 border-b border-border">
              <span className="text-[10px] font-black uppercase tracking-[0.15em] text-muted-foreground/60">Entity Inspector</span>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon" className="h-7 w-7 rounded-md hover:bg-accent/10">
                  <Search className="w-3.5 h-3.5 opacity-30" />
                </Button>
              </div>
            </div>

            <ScrollArea className="flex-1">
              <div className="p-4 flex flex-col gap-8">
                {/* 1. Article Outline */}
                <div>
                   <h5 className="text-[9px] font-black uppercase text-muted-foreground/40 tracking-[0.2em] mb-4">Core Concepts</h5>
                   <div className="space-y-1">
                      {sections.map(s => (
                        <div 
                          key={s.id} 
                          onClick={() => handleSectionSelect(s.id)}
                          className={cn(
                            "flex items-center gap-3 px-3 py-1.5 rounded-md cursor-pointer transition-all text-xs border border-transparent",
                            s.id === activeSectionId 
                              ? "bg-primary/5 text-primary font-black border-primary/20" 
                              : "text-muted-foreground hover:bg-accent/10"
                          )}
                        >
                          <ChevronRight className={cn("w-3 h-3 opacity-20", s.id === activeSectionId && "opacity-100")} />
                          <span className="truncate">{s.title}</span>
                        </div>
                      ))}
                   </div>
                </div>

                {/* 2. Intelligence Middleware */}
                <div>
                   <h5 className="text-[9px] font-black uppercase text-muted-foreground/40 tracking-[0.2em] mb-4">Omega Middleware</h5>
                   <div className="space-y-2">
                       <IntelligenceAction 
                         title="Omega Ideate" 
                         desc="Strategic research expansion" 
                         icon={<Network className="w-4 h-4" />}
                         onClick={onIdeate}
                       />
                       <IntelligenceAction 
                         title="Evidence Hub" 
                         desc="Ingest findings from hub" 
                         icon={<Search className="w-4 h-4" />}
                         onClick={() => onSearch("Latest advancements")}
                       />
                       <IntelligenceAction 
                         title="Wiki Refactor" 
                         desc="Autonomous cross-linking" 
                         icon={<BrainCircuit className="w-4 h-4" />}
                         onClick={() => onSynthesize("Optimize graph density.")}
                       />
                   </div>
                </div>

                {/* 3. Knowledge Graph Viz */}
                <div className="mt-4 p-1 rounded-3xl bg-slate-50 border border-border aspect-square flex flex-col items-center justify-center relative overflow-hidden group shadow-inner">
                  <div className="absolute inset-0 z-0">
                     <ResearchGraph 
                       data={graphData} 
                       onNodeClick={(node) => {
                         // Interactive logic
                       }} 
                     />
                  </div>
                  
                   {/* Minimized label */}
                   <div className="absolute top-4 left-4 z-10 bg-card/90 backdrop-blur-md px-3 py-1.5 rounded-full border border-border shadow-sm pointer-events-none">
                     <p className="text-[9px] font-black uppercase text-primary tracking-widest flex items-center gap-2">
                       <Network className="w-2.5 h-2.5" />
                       Graph Subconscious
                     </p>
                  </div>

                  {(!graphData || !graphData.nodes || graphData.nodes.length === 0) && (
                    <div className="relative z-10 flex flex-col items-center gap-2 opacity-20 pointer-events-none grayscale">
                       <Network className="w-8 h-8" />
                       <p className="text-[9px] font-mono tracking-tighter">No Linked Context</p>
                    </div>
                  )}
                </div>
              </div>
            </ScrollArea>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  )
}

function RibbonButton({ icon, active, onClick, disabled }: { icon: React.ReactNode, active?: boolean, onClick?: () => void, disabled?: boolean }) {
  return (
    <button 
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "h-10 w-10 rounded-xl flex items-center justify-center transition-all duration-300 relative group outline-none border border-transparent",
        active 
          ? "text-primary bg-primary/10 border-primary/20 shadow-sm" 
          : "text-muted-foreground/30 hover:text-foreground hover:bg-accent/10 active:scale-95",
        disabled && "opacity-40 cursor-not-allowed grayscale"
      )}
    >
      {active && <div className="absolute left-[-15px] w-1 h-5 bg-primary rounded-r-full shadow-sm" />}
      {icon}
    </button>
  )
}

function NotebookItem({ notebook, active, onClick }: { notebook: ResearchNotebook, active: boolean, onClick: () => void }) {
  return (
    <div 
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-all group",
        active ? "bg-primary text-white shadow-md" : "text-muted-foreground hover:bg-accent/10 hover:text-foreground"
      )}
    >
      <FolderOpen className={cn("w-3.5 h-3.5 transition-transform", active ? "scale-110 text-white" : "opacity-30 group-hover:opacity-100")} />
      <span className={cn("text-xs font-bold truncate flex-1", active && "tracking-tight")}>{notebook.name}</span>
       {active && <div className="w-1.5 h-1.5 rounded-full bg-card/40" />}
    </div>
  )
}

function IntelligenceAction({ title, desc, icon, onClick }: { title: string, desc: string, icon: React.ReactNode, onClick?: () => void }) {
  return (
    <button 
      onClick={onClick}
       className="w-full p-4 rounded-xl bg-card border border-border hover:border-primary/30 hover:shadow-md transition-all flex items-start gap-4 group text-left outline-none"
    >
      <div className="w-10 h-10 rounded-lg bg-slate-50 flex items-center justify-center border border-border text-muted-foreground/40 group-hover:text-primary group-hover:border-primary/20 transition-all">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <h6 className="text-[11px] font-black tracking-tight text-foreground mb-0.5">{title}</h6>
        <p className="text-[9px] text-muted-foreground/60 leading-relaxed font-mono">{desc}</p>
      </div>
    </button>
  )
}
