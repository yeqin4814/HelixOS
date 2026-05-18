"use client"

import { motion, AnimatePresence } from "framer-motion"
import {
  Network,
  LayoutGrid,
  BrainCircuit,
  ArrowRight,
  FlaskConical,
  Plus,
  Search,
  Layers,
  TrendingUp,
} from "lucide-react"
import { Button } from "@/components/atomic/button"
import { Badge } from "@/components/atomic/badge"
import { cn } from "@/lib/utils"
import { FindingCard, ResearchNotebook } from "@/types/research"
import { DiscoveryGrid } from "../DiscoveryGrid"
import { KnowledgeGraph } from "../KnowledgeGraph"
import ScreeningSurface from "../screening/ScreeningSurface"

interface ReviewTabProps {
  activeNotebook: ResearchNotebook | undefined
  notebooks: ResearchNotebook[]
  selectFinding: (f: FindingCard) => void
  workbenchView: 'grid' | 'graph'
  setWorkbenchView: (view: 'grid' | 'graph') => void
  onNavigateToSynthesize: () => void
  onNavigateToDiscover: () => void
}

export function ReviewTab({
  activeNotebook,
  notebooks,
  selectFinding,
  workbenchView,
  setWorkbenchView,
  onNavigateToSynthesize,
  onNavigateToDiscover,
}: ReviewTabProps) {
  const findings = activeNotebook?.findings || []

  return (
    <div className="flex flex-col">
      {/* Header Bar */}
      <div className="border-b border-border bg-slate-50 dark:bg-slate-900 px-8 py-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-6">
          <div className="space-y-0.5">
            <h2 className="text-lg font-bold tracking-tight font-fira">
              {activeNotebook?.name || "No Notebook"}
            </h2>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-3 h-3 text-primary/60" />
              <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground/60 font-fira">
                Notebook Evidence Repository
              </span>
            </div>
          </div>
          {findings.length > 0 && (
            <Badge variant="outline" className="rounded-lg py-1.5 px-4 font-mono text-[10px] tracking-widest border-primary/20 text-primary bg-primary/5">
              {findings.length} Evidence Nodes
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-3">
          {/* View toggle */}
          <div className="flex items-center bg-muted/60 p-1 rounded-lg border border-border/50">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setWorkbenchView('grid')}
              className={cn(
                "h-8 px-4 rounded-lg text-[11px] font-bold uppercase tracking-wider transition-all",
                workbenchView === 'grid' ? "bg-background text-primary shadow-sm" : "text-muted-foreground/50"
              )}
            >
              <LayoutGrid className="w-3.5 h-3.5 mr-1.5" /> Grid
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setWorkbenchView('graph')}
              className={cn(
                "h-8 px-4 rounded-lg text-[11px] font-bold uppercase tracking-wider transition-all",
                workbenchView === 'graph' ? "bg-background text-primary shadow-sm" : "text-muted-foreground/50"
              )}
            >
              <Network className="w-3.5 h-3.5 mr-1.5" /> Graph
            </Button>
          </div>

          {/* Synthesize CTA */}
          <Button
            onClick={onNavigateToSynthesize}
            disabled={findings.length === 0}
            className="rounded-lg h-10 px-6 bg-primary text-white text-[11px] font-bold uppercase tracking-[0.12em] shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all font-fira"
          >
            <BrainCircuit className="w-4 h-4 mr-2" /> Synthesize
            <ArrowRight className="w-3.5 h-3.5 ml-2" />
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="px-8 py-8">
        <div className="max-w-6xl mx-auto">
          {activeNotebook?.id ? (
            <div className="mb-8 rounded-lg border border-border/60 bg-card/70 shadow-sm">
              <ScreeningSurface notebookId={activeNotebook.id} />
            </div>
          ) : null}

          {activeNotebook && findings.length > 0 ? (
            <AnimatePresence mode="wait">
              {workbenchView === 'graph' ? (
                <motion.div
                  key="graph"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="h-[600px] w-full bg-slate-50 dark:bg-slate-900/50 border border-border rounded-lg overflow-hidden shadow-sm relative"
                >
                  {/* Graph overlay label */}
                  <div className="absolute top-6 left-6 z-10 flex items-center gap-3 bg-white dark:bg-slate-800 px-4 py-2 rounded-lg border border-border text-[10px] font-black uppercase tracking-[0.2em] text-primary shadow-sm font-fira">
                    <Network className="w-3 h-3" /> Knowledge Topology
                  </div>
                  <div className="w-full h-full">
                    <KnowledgeGraph 
                      data={findings} 
                      edges={activeNotebook?.graphData?.links}
                    />
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="grid"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="grid grid-cols-1 md:grid-cols-2 gap-3 pb-20"
                >
                  {findings.map((f: FindingCard, idx) => (
                    <motion.div
                      key={f.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: idx * 0.03 }}
                      className="group bg-card border border-border/60 rounded-lg p-6 hover:border-primary/40 hover:bg-muted/5 transition-all cursor-pointer relative overflow-hidden shadow-sm hover:shadow-premium active:scale-[0.99]"
                      onClick={() => selectFinding(f)}
                    >
                      {f.relevance > 0.9 && (
                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-3xl opacity-50 rounded-full pointer-events-none" />
                      )}

                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20">
                          <FlaskConical className="w-4 h-4 text-primary" />
                        </div>
                        <div className="space-y-0.5">
                          <h5 className="text-[11px] font-bold uppercase tracking-[0.12em] text-primary/60 font-fira">
                            {f.type || 'Finding'}
                          </h5>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/60 font-fira">
                            {f.source} • {f.year || '2024'}
                          </p>
                        </div>
                      </div>

                      <h4 className="font-black text-base mb-3 group-hover:text-primary transition-colors leading-tight font-fira">{f.title}</h4>
                      <p className="text-[12px] text-muted-foreground/60 line-clamp-3 leading-relaxed font-medium mb-4">
                        {f.findings}
                      </p>

                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {f.entities?.slice(0, 4).map((entity, entityIdx) => (
                          <span key={`${entity}-${entityIdx}`} className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-lg bg-muted border border-border/50 text-muted-foreground/60">
                            {entity}
                          </span>
                        ))}
                      </div>

                      <div className="pt-4 border-t border-border/50 flex items-center justify-between">
                        <div className="flex items-center gap-1.5 font-fira">
                          <div className="w-2 h-2 rounded-full bg-primary" />
                          <span className="text-[11px] font-bold text-primary uppercase">{Math.round(f.relevance * 100)}% Match</span>
                        </div>
                        <ArrowRight className="w-4 h-4 text-primary/20 group-hover:text-primary group-hover:translate-x-1 transition-all" />
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          ) : (
            /* Empty state */
            <div className="flex flex-col items-center justify-center py-32 border-2 border-dashed border-border/50 rounded-lg bg-muted/5 space-y-8">
              <div className="relative">
                <div className="absolute inset-0 bg-primary/20 blur-[60px] rounded-full animate-pulse" />
                <div className="relative p-10 bg-background rounded-lg border border-border shadow-xl">
                  <Layers className="w-12 h-12 text-muted-foreground/20" />
                </div>
              </div>
              <div className="space-y-3 text-center max-w-md">
                <h3 className="text-xl font-black tracking-tight">No Evidence Collected</h3>
                <p className="text-sm text-muted-foreground/60 leading-relaxed">
                  Go to the <strong>Discover</strong> tab to search for topics and integrate evidence into your notebook.
                </p>
              </div>
              <Button
                onClick={onNavigateToDiscover}
                variant="outline"
                className="rounded-lg px-8 h-12 border-primary/20 text-primary font-black uppercase tracking-widest text-[11px] hover:bg-primary/5 transition-all"
              >
                <Search className="w-4 h-4 mr-2" /> Start Discovering
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
