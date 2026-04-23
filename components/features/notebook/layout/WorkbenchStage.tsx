"use client"

import { motion, AnimatePresence } from "framer-motion"
import { 
  TrendingUp, 
  Network, 
  FlaskConical, 
  Plus, 
  Layers, 
  Workflow 
} from "lucide-react"
import { SynthesisLab } from "../SynthesisLab"
import { KnowledgeGraph } from "../KnowledgeGraph"
import { EvidenceMetadata } from "../EvidenceMetadata"
import { PICOContext } from "../PICOContext"
import { Badge } from "@/components/atomic/badge"
import { Button } from "@/components/atomic/button"
import { ScrollArea } from "@/components/atomic/scroll-area"
import { DiscoveryGrid } from "../DiscoveryGrid"
import { FindingCard, ResearchNotebook } from "@/types/research"

interface WorkbenchStageProps {
  activeNotebook: ResearchNotebook | undefined
  workbenchView: 'grid' | 'graph'
  notebooks: ResearchNotebook[]
  selectFinding: (f: FindingCard) => void
  setIsNewNotebookDialogOpen: (open: boolean) => void
  toggleSources: () => void
}

export function WorkbenchStage({
  activeNotebook,
  workbenchView,
  notebooks,
  selectFinding,
  setIsNewNotebookDialogOpen,
  toggleSources
}: WorkbenchStageProps) {
  return (
    <ScrollArea className="flex-1">
      <div className="p-12 max-w-6xl mx-auto">
        {activeNotebook ? (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-12"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                   <h1 className="text-4xl font-black tracking-tight text-foreground uppercase">{activeNotebook.name}</h1>
                   <div className="flex items-center gap-3">
                      <TrendingUp className="w-3.5 h-3.5 text-primary/60" />
                      <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">Native Local Persisted Notebook</span>
                   </div>
                </div>
                <Badge variant="outline" className="rounded-xl py-2 px-6 font-mono text-[10px] tracking-widest border-primary/20 text-primary bg-primary/5 shadow-premium">
                  {activeNotebook.findings?.length || 0} EVIDENCE NODES
                </Badge>
              </div>
              <p className="text-muted-foreground text-sm max-w-3xl leading-relaxed border-l-2 border-primary/20 pl-6 py-2">
                {activeNotebook.description || "Synthesizing multi-source evidence into a cohesive clinical strategy. Optimized for high-density analysis and therapeutic discovery."}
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
                  {activeNotebook.findings && activeNotebook.findings.length > 0 ? (
                    <div className="w-full h-full p-4">
                      <DiscoveryGrid 
                        results={activeNotebook.findings}
                        notebooks={notebooks}
                        isSearching={false}
                        selectedIds={[]}
                        onToggleSelection={() => {}}
                        onBulkCollect={() => {}}
                        onFeedback={() => {}}
                        onCollect={async () => {}}
                        onNewNotebook={() => {}}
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
                  {activeNotebook.findings?.map((f: FindingCard) => (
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
                             <p className="text-[9px] font-mono text-muted-foreground/60 uppercase font-black">{f.source} • {f.year || '2024'}</p>
                          </div>
                        </div>
                        
                        <h4 className="font-black text-xl mb-6 group-hover:text-primary transition-colors leading-tight">{f.title}</h4>
                        <p className="text-[13px] text-muted-foreground/70 line-clamp-4 leading-relaxed font-medium mb-8">
                          {f.findings}
                        </p>
                        
                        <div className="flex flex-wrap gap-2 mb-8">
                          {f.entities?.slice(0, 3).map((entity, entityIdx) => (
                            <span key={`${entity}-${entityIdx}`} className="text-[9px] font-black uppercase px-3 py-1 rounded-xl bg-muted border border-border/50 text-muted-foreground/60 transition-colors group-hover:bg-primary/5 group-hover:text-primary">
                              {entity}
                            </span>
                          ))}
                        </div>

                        <div className="pt-8 border-t border-border/50 flex items-center justify-between">
                           <div className="flex items-center gap-4">
                              <div className="flex items-center gap-1.5">
                                 <div className="w-2 h-2 rounded-full bg-primary" />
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
                  {(!activeNotebook.findings || activeNotebook.findings.length === 0) && (
                    <div className="col-span-full py-32 flex flex-col items-center justify-center border-2 border-dashed border-border/60 rounded-[4rem] bg-muted/5 space-y-8 group hover:bg-muted/10 transition-all">
                        <div className="relative">
                           <div className="absolute inset-0 bg-primary/20 blur-[60px] opacity-0 group-hover:opacity-100 transition-opacity" />
                           <div className="relative p-10 bg-background rounded-[2.5rem] border border-border shadow-xl">
                              <Layers className="w-12 h-12 text-muted-foreground/20 group-hover:text-primary/40 transition-colors" />
                           </div>
                        </div>
                        <div className="space-y-3 text-center px-10">
                           <h3 className="text-xl font-bold tracking-tight">Active notebook empty</h3>
                           <p className="text-xs font-medium text-muted-foreground/60 max-w-xs uppercase tracking-widest leading-relaxed">Gather evidence to begin synthesis</p>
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
                Start a research pilot with instant local persistence. Select an existing notebook or create a new synthesis topic.
              </p>
            </div>
            <div className="flex items-center gap-4">
               <Button 
                onClick={() => setIsNewNotebookDialogOpen(true)}
                className="rounded-2xl px-10 h-14 bg-primary text-white font-black uppercase tracking-widest text-[10px] shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
              >
                <Plus className="w-4 h-4 mr-2" /> New Notebook
              </Button>
            </div>
          </div>
        )}
      </div>
    </ScrollArea>
  )
}
