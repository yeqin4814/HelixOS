"use client"

import { motion, AnimatePresence } from "framer-motion"
import {
  Library,
  BookOpen,
  Sparkles,
  Search,
  Database,
  RefreshCcw,
  Zap,
  Network,
  Scale,
  BrainCircuit,
  Loader2,
  Plus,
  ArrowRight
} from "lucide-react"
import { Button } from "@/components/atomic/button"
import { Badge } from "@/components/atomic/badge"
import { ScrollArea } from "@/components/atomic/scroll-area"
import { WikiSectionCard } from "../synthesis/WikiSectionCard"
import { ResearchNotebook, WikiSection } from "@/types/research"
import { useState } from "react"
import { toast } from "sonner"
import { compoundEvidenceToWiki } from "@/lib/actions/research/wiki-actions"

interface WikiTabProps {
  activeNotebook: ResearchNotebook | undefined
  onUpdateSection: (notebookId: string, section: any) => void
  onDeleteSection: (id: string) => void
  onNavigateToDiscover: () => void
}

export function WikiTab({
  activeNotebook,
  onUpdateSection,
  onDeleteSection,
  onNavigateToDiscover
}: WikiTabProps) {
  const [isCompounding, setIsCompounding] = useState(false)
  const sections = activeNotebook?.wikiSections || []
  
  const handleCompound = async () => {
    if (!activeNotebook) return
    setIsCompounding(true)
    
    try {
      // In a real Karpathy Wiki, we'd only pass 'un-ingested' findings
      // For now, we pass all findings as a demo of the Librarian's batch capability
      const result = await compoundEvidenceToWiki(
        activeNotebook.id,
        activeNotebook.findings || [],
        sections
      )
      
      if (result.success) {
        toast.success("Knowledge Compounding Complete")
      } else {
        toast.error(result.error || "Compounding failed")
      }
    } catch (e) {
      console.error(e)
      toast.error("Librarian Agent Offline")
    } finally {
      setIsCompounding(false)
    }
  }

  return (
    <div className="h-full flex flex-col bg-[#FDFDFD] dark:bg-[#0A0A0A]">
      {/* Wiki Management Header */}
      <div className="border-b border-border/40 bg-background/40 backdrop-blur-3xl px-8 py-5 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-6">
          <div className="w-12 h-12 rounded-2xl bg-primary/5 flex items-center justify-center border border-primary/10 shadow-inner">
            <Library className="w-6 h-6 text-primary" />
          </div>
          <div className="space-y-1">
            <h2 className="text-xl font-black tracking-tight font-fira text-foreground">
              Second Brain Wiki
            </h2>
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="rounded-lg py-0.5 px-2 bg-emerald-500/5 text-emerald-500 border-emerald-500/20 text-[9px] font-black uppercase tracking-widest">
                Wiki Sync Active
              </Badge>
              <span className="text-[10px] font-bold text-muted-foreground/40 uppercase tracking-[0.15em] font-fira">
                {sections.length} Living Concepts • {activeNotebook?.findings?.length || 0} Grounding Nodes
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
             variant="ghost"
             size="sm"
             className="rounded-xl h-10 px-4 text-[10px] font-black uppercase tracking-widest font-fira hover:bg-muted/50"
          >
            <Network className="w-3.5 h-3.5 mr-2 text-muted-foreground/40" />
            Graph Mapping
          </Button>

          <Button
            onClick={handleCompound}
            disabled={isCompounding || !activeNotebook}
            className="rounded-xl h-10 px-8 bg-black dark:bg-white text-white dark:text-black text-[11px] font-black uppercase tracking-[0.2em] shadow-2xl hover:scale-[1.02] active:scale-95 transition-all font-fira group"
          >
            {isCompounding ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Zap className="w-4 h-4 mr-2 text-yellow-400 group-hover:animate-pulse" />
            )}
            {isCompounding ? "Librarian Syncing..." : "Synthesize Wiki"}
          </Button>
        </div>
      </div>

      {/* Stats Cluster */}
      <div className="px-8 pt-8 pb-4 grid grid-cols-1 md:grid-cols-4 gap-6 shrink-0">
        {[
           { label: 'Total Entities', value: '14', icon: Database, color: 'text-blue-500' },
           { label: 'Consensus Level', value: '94%', icon: Scale, color: 'text-emerald-500' },
           { label: 'Unresolved Gaps', value: '3', icon: RefreshCcw, color: 'text-rose-500' },
           { label: 'World Model Drift', value: 'Minimal', icon: BrainCircuit, color: 'text-primary' },
        ].map((stat, i) => (
          <div key={i} className="glass-premium p-5 rounded-2xl border-white/10 flex items-center justify-between shadow-sm">
             <div className="space-y-1">
                <p className="text-[9px] font-black uppercase tracking-[0.15em] text-muted-foreground/50 font-fira">{stat.label}</p>
                <p className="text-xl font-black tracking-tight font-fira">{stat.value}</p>
             </div>
             <stat.icon className={`w-5 h-5 ${stat.color} opacity-40`} />
          </div>
        ))}
      </div>

      {/* Main Knowledge Surface */}
      <ScrollArea className="flex-1">
        <div className="max-w-6xl mx-auto px-8 py-10">
          {sections.length > 0 ? (
            <div className="grid grid-cols-1 gap-12 pb-32">
              {sections.map((section, idx) => (
                <motion.div
                  key={section.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                >
                   <WikiSectionCard 
                    section={section} 
                    onEdit={(s) => onUpdateSection(activeNotebook!.id, s)}
                    onDelete={onDeleteSection}
                  />
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-40 border-2 border-dashed border-border/40 rounded-[2.5rem] bg-muted/5 space-y-10 group relative overflow-hidden">
               {/* Decorative Background */}
               <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
               
               <div className="relative">
                 <div className="absolute inset-0 bg-primary/20 blur-[80px] rounded-full animate-pulse-slow" />
                 <div className="relative w-28 h-28 bg-white dark:bg-zinc-900 border border-border shadow-2xl rounded-[32px] flex items-center justify-center">
                   <BookOpen className="w-12 h-12 text-primary/30 group-hover:scale-110 group-hover:text-primary transition-all duration-700" />
                 </div>
               </div>
               
               <div className="space-y-4 text-center max-w-sm px-6">
                 <h3 className="text-3xl font-black tracking-tight font-fira">Empty Repository</h3>
                 <p className="text-sm text-muted-foreground/50 leading-relaxed font-medium">
                    The world model is a blank slate. Research evidence exists in your notebook but has not been resolved into wiki pages.
                  </p>
               </div>
               
               <div className="flex items-center gap-4 relative z-10">
                  <Button
                    onClick={onNavigateToDiscover}
                    variant="outline"
                    className="rounded-2xl px-10 h-14 border-primary/20 text-primary font-black uppercase tracking-widest text-[11px] hover:bg-primary/5 transition-all shadow-lg active:scale-95"
                  >
                    <Search className="w-4 h-4 mr-2" /> Find Findings
                  </Button>
                  <Button
                    onClick={handleCompound}
                    disabled={isCompounding || !activeNotebook}
                    className="rounded-2xl px-12 h-14 bg-primary text-white font-black uppercase tracking-widest text-[11px] hover:scale-105 active:scale-95 transition-all shadow-[0_20px_50px_rgba(235,92,60,0.3)]"
                  >
                    {isCompounding ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Zap className="w-4 h-4 mr-2" />}
                    Initialize Wiki
                  </Button>
               </div>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
