"use client"

import React, { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  History, 
  Search, 
  Sparkles, 
  ThumbsUp, 
  ThumbsDown, 
  Bookmark, 
  Share2, 
  MoreVertical, 
  FileText, 
  Beaker, 
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  Globe,
  Library,
  FolderPlus,
  Network,
  Check,
  CheckCircle,
  Plus,
  PlusCircle,
  Zap
} from "lucide-react"
import { KnowledgeGraph } from "./KnowledgeGraph"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { FindingCard, ResearchCollection } from "@/types/research"
import { EvidenceMetadata } from "./EvidenceMetadata"

interface DiscoveryGridProps {
  results: FindingCard[]
  selectedIds: string[]
  onToggleSelection: (id: string) => void
  onBulkCollect: () => void
  isSearching: boolean
  onFeedback: (id: string, isPositive: boolean) => void
  onCollect: (finding: FindingCard, collectionId?: string) => Promise<void>
  collections: ResearchCollection[]
  onNewCollection: () => void
  onFindingSelect: (finding: FindingCard) => void
  forcedView?: 'grid' | 'graph'
  compactView?: boolean
}

export function DiscoveryGrid({ 
  results, 
  selectedIds,
  onToggleSelection,
  onBulkCollect,
  isSearching, 
  onFeedback, 
  onCollect,
  collections,
  onNewCollection,
  onFindingSelect,
  forcedView = 'grid',
  compactView = false
}: DiscoveryGridProps) {
  // Use forcedView directly for rendering
  const showGraph = forcedView === 'graph'

  if (isSearching && results.length === 0) {
    return (
      <div className="h-80 flex flex-col items-center justify-center space-y-4">
        <div className="relative">
          <div className="absolute inset-0 bg-primary rounded-full blur-2xl opacity-10 animate-pulse" />
          <LoaderPulse />
        </div>
        <div className="text-center space-y-1">
          <p className="font-black uppercase tracking-widest text-primary text-sm">Scouting Global Literature</p>
          <p className="text-xs text-muted-foreground/60">Connecting Knowledge Graphs and Clinical Registries...</p>
        </div>
      </div>
    )
  }

  if (results.length === 0) {
    return (
      <div className="h-80 flex flex-col items-center justify-center text-muted-foreground/20 bg-muted/30 rounded-[3rem] border border-dashed border-border/50 shadow-inner transition-all duration-700">
        <Search className="w-12 h-12 mb-4 opacity-10" />
        <p className="font-black uppercase tracking-widest text-[10px]">Waiting for Scout Mission</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Feed Controls */}
      <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-3">
                 <div className="flex items-center gap-2 px-4 py-2 bg-muted border border-border rounded-xl shadow-sm transition-all duration-300">
                    <TrendingUp className="w-3 h-3 text-primary/60" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50">
                        {results.length} SCOUT FINDINGS
                    </span>
                 </div>
            </div>

            {selectedIds.length > 0 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                    <Button 
                         size="sm" 
                         onClick={onBulkCollect}
                         className="h-9 px-6 rounded-xl bg-primary hover:bg-primary/90 text-white text-[10px] font-black uppercase tracking-widest shadow-premium active:scale-95 transition-all"
                    >
                         <PlusCircle className="w-3.5 h-3.5 mr-2" />
                         Injest Selected ({selectedIds.length})
                    </Button>
                </motion.div>
            )}
      </div>

      <AnimatePresence mode="wait">
        {showGraph ? (
            <motion.div 
                key="graph"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="h-[500px] w-full bg-card/50 border border-border rounded-[3rem] overflow-hidden shadow-premium backdrop-blur-sm"
            >
                <KnowledgeGraph data={results} />
            </motion.div>
        ) : (
            <motion.div 
                key="grid"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className={cn(
                    "grid gap-4 pb-20",
                    compactView ? "grid-cols-1" : "grid-cols-1 xl:grid-cols-2"
                )}
            >
              {results.map((finding, idx) => (
                <motion.div
                  key={finding.id}
                  initial={{ opacity: 0, scale: 0.98, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: idx * 0.05 }}
                  className="cursor-pointer"
                >
                  <Card 
                    onClick={() => onFindingSelect(finding)}
                    className={cn(
                    "group relative overflow-hidden bg-card border-border hover:border-primary/40 transition-all duration-300 hover:shadow-premium",
                    finding.relevance > 0.95 && "ring-1 ring-primary/20 bg-background/50",
                    selectedIds.includes(finding.id) && "ring-2 ring-primary border-primary/50 bg-primary/5",
                    compactView && "border-none shadow-none bg-transparent hover:bg-muted/30"
                  )}>
                    <AnimatePresence>
                        {selectedIds.includes(finding.id) && (
                            <motion.div 
                                initial={{ scale: 0, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                className="absolute top-4 right-4 z-10 w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center shadow-lg"
                            >
                                <Check className="w-3.5 h-3.5" />
                            </motion.div>
                        )}
                    </AnimatePresence>
 
                    {finding.relevance > 0.95 && !compactView && (
                      <div className="absolute top-0 right-0 w-48 h-48 bg-primary/5 blur-[40px] rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
                    )}
                    
                    <CardContent className={cn("p-5", compactView && "p-3")}>
                      <div className="flex justify-between items-start mb-4">
                        <EvidenceMetadata finding={finding} variant="compact" />
                        <div className="flex gap-2">
                          <Button 
                            onClick={(e) => {
                              e.stopPropagation();
                              onCollect(finding);
                            }}
                            variant="ghost" 
                            size="icon" 
                            className="w-8 h-8 rounded-full border border-border/40 hover:bg-primary/5 hover:text-primary transition-colors active:scale-90"
                          >
                             <Plus className="w-4 h-4" />
                          </Button>
                          {!compactView && (
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                                <Button variant="ghost" size="icon" className="w-8 h-8 rounded-full border border-border/40 hover:bg-primary/5 hover:text-primary transition-colors active:scale-90">
                                  <MoreVertical className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="bg-card/90 backdrop-blur-md rounded-2xl p-1.5 border-border/50">
                                  <DropdownMenuItem 
                                      className="rounded-xl px-4 py-2.5 text-[10px] font-black uppercase tracking-widest text-muted-foreground/50"
                                      onClick={(e) => {
                                          e.stopPropagation();
                                          onToggleSelection(finding.id);
                                      }}
                                  >
                                      {selectedIds.includes(finding.id) ? 'Deselect Insight' : 'Select for Synthesis'}
                                  </DropdownMenuItem>
                                  <Separator className="bg-border/20 my-1.5" />
                                  {collections.length > 0 ? (
                                      collections.map(c => (
                                          <DropdownMenuItem 
                                              key={c.id} 
                                              className="rounded-xl px-4 py-2.5 text-[10px] font-black uppercase tracking-widest hover:text-primary transition-all ml-1"
                                              onClick={(e) => {
                                                  e.stopPropagation();
                                                  onCollect(finding, c.id);
                                              }}
                                          >
                                              <FolderPlus className="w-3 h-3 mr-2 opacity-40" /> Add to {c.name}
                                          </DropdownMenuItem>
                                      ))
                                  ) : (
                                      <DropdownMenuItem 
                                          className="rounded-xl px-4 py-2.5 text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 italic"
                                          disabled
                                      >
                                          No collections found
                                      </DropdownMenuItem>
                                  )}
                                  <Separator className="bg-border/10 my-1.5" />
                                  <DropdownMenuItem 
                                      className="rounded-xl px-4 py-2.5 text-[10px] font-black uppercase tracking-widest text-primary hover:bg-primary/5 transition-all"
                                      onClick={(e) => {
                                          e.stopPropagation();
                                          onNewCollection();
                                      }}
                                  >
                                      <Plus className="w-3 h-3 mr-2" /> Create New Collection
                                  </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          )}
                        </div>
                      </div>

                      <h4 className={cn("text-sm font-bold text-foreground line-clamp-2 leading-tight mb-3", compactView && "text-xs mb-2")}>
                        {finding.title}
                      </h4>
                      
                      <p className={cn("text-[11px] font-medium text-muted-foreground/60 line-clamp-3 leading-relaxed mb-4", compactView && "text-[10px] line-clamp-2 mb-2")}>
                        {finding.findings}
                      </p>

                      {!compactView && (
                        <div className="flex flex-wrap gap-1.5 mb-4">
                          {finding.entities.slice(0, 3).map(entity => (
                            <span key={entity} className="text-[8px] font-black uppercase px-2 py-0.5 rounded-md bg-muted border border-border text-muted-foreground/50">
                              {entity}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="flex flex-col gap-2 pt-3 border-t border-border/50">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                     <div className="flex h-1.5 w-24 bg-muted rounded-full overflow-hidden gap-0.5">
                                         {/* Multi-segment weight bar */}
                                         <div className="h-full bg-primary/70 transition-all duration-500" style={{ width: `${(finding.analytics?.weights.semantic_fit || 0.4) * 100}%` }} />
                                         <div className="h-full bg-emerald-400/70 transition-all duration-500" style={{ width: `${(finding.analytics?.weights.recency || 0.3) * 100}%` }} />
                                         <div className="h-full bg-amber-400/70 transition-all duration-500" style={{ width: `${(finding.analytics?.weights.authority || 0.2) * 100}%` }} />
                                         <div className="h-full bg-rose-400/70 transition-all duration-500" style={{ width: `${(finding.analytics?.weights.clinical_impact || 0.1) * 100}%` }} />
                                     </div>
                                     <TooltipProvider>
                                         <Tooltip>
                                             <TooltipTrigger asChild>
                                                 <span className="text-[10px] font-black text-primary uppercase cursor-help hover:opacity-80 transition-opacity">
                                                     {Math.round(finding.relevance * 100)}% Helix REL
                                                 </span>
                                             </TooltipTrigger>
                                             <TooltipContent className="p-3 bg-card border-border shadow-premium rounded-xl w-60">
                                                 <div className="space-y-2">
                                                     <p className="text-[10px] font-black uppercase text-primary mb-1">Scout Weighting Engine</p>
                                                     <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                                                         <div className="flex justify-between items-center">
                                                             <span className="text-[9px] text-muted-foreground uppercase tracking-widest">Semantic Fit</span>
                                                             <span className="text-[9px] font-bold text-foreground">{Math.round((finding.analytics?.weights.semantic_fit || 0.4) * 100)}%</span>
                                                         </div>
                                                         <div className="flex justify-between items-center">
                                                             <span className="text-[9px] text-muted-foreground uppercase tracking-widest">Recency</span>
                                                             <span className="text-[9px] font-bold text-foreground">{Math.round((finding.analytics?.weights.recency || 0.3) * 100)}%</span>
                                                         </div>
                                                         <div className="flex justify-between items-center">
                                                             <span className="text-[9px] text-muted-foreground uppercase tracking-widest">Authority</span>
                                                             <span className="text-[9px] font-bold text-foreground">{Math.round((finding.analytics?.weights.authority || 0.2) * 100)}%</span>
                                                         </div>
                                                         <div className="flex justify-between items-center">
                                                             <span className="text-[9px] text-muted-foreground uppercase tracking-widest">Impact</span>
                                                             <span className="text-[9px] font-bold text-foreground">{Math.round((finding.analytics?.weights.clinical_impact || 0.1) * 100)}%</span>
                                                         </div>
                                                     </div>
                                                     <div className="pt-2 mt-2 border-t border-border/30">
                                                         <p className="text-[8px] text-muted-foreground/60 italic leading-tight uppercase font-medium">
                                                            Reinforced by RL agentic feedback loop at {new Date().toLocaleDateString()}
                                                         </p>
                                                     </div>
                                                 </div>
                                             </TooltipContent>
                                         </Tooltip>
                                     </TooltipProvider>
                                </div>
                                <div className="flex items-center gap-3">
                                   {finding.analytics?.citations !== undefined && (
                                     <span className="flex items-center gap-1 text-[9px] font-bold text-muted-foreground/50 uppercase">
                                       <Zap className="w-2.5 h-2.5 text-primary/40 fill-primary/10" />
                                       {finding.analytics.citations} Citations
                                     </span>
                                   )}
                                   <span className="text-[9px] font-bold text-muted-foreground/40 uppercase tracking-tighter">{finding.source}</span>
                                </div>
                            </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function LoaderPulse() {
  return (
    <div className="flex items-center gap-1.5 h-8">
      {[0, 1, 2, 3].map((i) => (
        <motion.div
          key={i}
          animate={{
            scaleY: [1, 2, 1],
            opacity: [0.3, 0.8, 0.3],
          }}
          transition={{
            duration: 0.8,
            repeat: Infinity,
            delay: i * 0.1,
          }}
          className="w-1 h-3 bg-primary rounded-full shadow-[0_0_10px_rgba(4,96,169,0.3)]"
        />
      ))}
    </div>
  )
}
