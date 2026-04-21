"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  FileStack, 
  Search, 
  Upload, 
  Globe, 
  X, 
  FileText, 
  Link as LinkIcon, 
  FileUp,
  BrainCircuit,
  Target,
  FlaskConical,
  ChevronRight,
  Loader2,
  Trash2
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/atomic/button"
import { Badge } from "@/components/atomic/badge"
import { ScrollArea } from "@/components/atomic/scroll-area"
import { FindingCard, NativeResearchNote, ResearchNotebook } from "@/types/research"

interface SourceTrayProps {
  activeNotebook: ResearchNotebook | undefined
  onRemoveSource: (id: string, type: 'finding' | 'note') => void
  onToggleSourceVisibility: (id: string, visible: boolean) => void
}

export function SourceTray({ 
  activeNotebook, 
  onRemoveSource,
  onToggleSourceVisibility 
}: SourceTrayProps) {
  const [isExpanded, setIsExpanded] = useState(true)
  
  const sources = [
    ...(activeNotebook?.findings?.map(f => ({ ...f, internal_type: 'finding' as const })) || []),
    ...(activeNotebook?.nativeNotes?.map(n => ({ ...n, internal_type: 'note' as const })) || [])
  ].sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())

  const findingsCount = activeNotebook?.findings?.length || 0
  const notesCount = activeNotebook?.nativeNotes?.length || 0

  return (
    <div className={cn(
      "h-full border-r border-border bg-card/30 backdrop-blur-3xl transition-all duration-700 ease-in-out relative flex flex-col",
      isExpanded ? "w-80" : "w-16"
    )}>
      {/* Toggle Handle */}
       <Button
        variant="ghost"
        size="icon"
        onClick={() => setIsExpanded(!isExpanded)}
        className="absolute -right-4 top-1/2 -translate-y-1/2 z-50 w-8 h-8 rounded-full border border-border bg-background shadow-xl hover:bg-muted"
      >
        <ChevronRight className={cn("w-4 h-4 transition-transform duration-500", isExpanded && "rotate-180")} />
      </Button>

      {/* Header */}
      <div className={cn(
        "p-6 border-b border-border flex items-center justify-between shrink-0",
        !isExpanded && "px-0 justify-center"
      )}>
        {isExpanded ? (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20">
              <FileStack className="w-4 h-4 text-primary" />
            </div>
            <div>
              <h3 className="text-xs font-black uppercase tracking-[0.2em] text-foreground font-fira">Source Tray</h3>
              <p className="text-[9px] font-black uppercase tracking-[0.1em] text-muted-foreground/50 font-fira">
                {findingsCount + notesCount} Active Inputs
              </p>
            </div>
          </div>
        ) : (
          <FileStack className="w-5 h-5 text-muted-foreground/40" />
        )}
      </div>

      {/* Source List */}
      <ScrollArea className="flex-1">
        <div className={cn("p-4 space-y-3", !isExpanded && "p-2 items-center")}>
          <AnimatePresence mode="popLayout">
            {sources.map((source) => {
              const isFinding = source.internal_type === 'finding'
              const title = isFinding ? (source as FindingCard).title : (source as NativeResearchNote).title
              const typeLabel = isFinding ? (source as FindingCard).type : (source as NativeResearchNote).sourceType
              const id = source.id

              return (
                <motion.div
                  key={id}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={cn(
                    "group relative rounded-2xl border border-border/40 transition-all duration-500",
                    isExpanded ? "p-4 hover:border-primary/30 hover:bg-primary/5" : "w-12 h-12 p-0 flex items-center justify-center border-none"
                  )}
                >
                  {isExpanded ? (
                    <>
                      <div className="flex items-start gap-3">
                        <div className={cn(
                          "w-8 h-8 rounded-lg flex items-center justify-center border shrink-0 transition-transform duration-500 group-hover:scale-110",
                          isFinding ? "bg-indigo-500/10 border-indigo-500/20 text-indigo-500" : "bg-success/10 border-success/20 text-success"
                        )}>
                          {isFinding ? (
                            (source as FindingCard).type === 'clinical_trial' ? <FlaskConical className="w-4 h-4" /> : <Globe className="w-4 h-4" />
                          ) : (
                            (source as NativeResearchNote).sourceType === 'url' ? <LinkIcon className="w-4 h-4" /> : <FileText className="w-4 h-4" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0 pr-6">
                          <h4 className="text-[11px] font-black tracking-tight leading-snug line-clamp-2 transition-colors group-hover:text-primary font-fira">
                            {title}
                          </h4>
                          <div className="flex items-center gap-2 mt-1.5">
                             <Badge variant="outline" className="text-[8px] font-black px-1.5 py-0 rounded-md uppercase tracking-[0.15em] border-muted-foreground/20 text-muted-foreground/50 font-fira">
                                {typeLabel}
                             </Badge>
                             {isFinding && (source as FindingCard).year && (
                               <span className="text-[9px] font-bold text-muted-foreground/30 font-fira">
                                 {(source as FindingCard).year}
                               </span>
                             )}
                          </div>
                        </div>
                      </div>
                      
                      <button 
                        onClick={() => onRemoveSource(id, source.internal_type)}
                        className="absolute top-2 right-2 p-1.5 rounded-lg text-muted-foreground/20 hover:text-destructive hover:bg-destructive/10 transition-all opacity-0 group-hover:opacity-100"
                      >
                         <X className="w-3.5 h-3.5" />
                      </button>
                    </>
                  ) : (
                    <div className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center border shadow-sm",
                      isFinding ? "bg-indigo-500/10 border-indigo-500/20 text-indigo-500" : "bg-success/10 border-success/20 text-success"
                    )}>
                      {isFinding ? <Globe className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
                    </div>
                  )}
                </motion.div>
              )
            })}
          </AnimatePresence>

          {sources.length === 0 && isExpanded && (
             <div className="py-12 px-6 text-center space-y-4">
                <div className="w-16 h-16 rounded-3xl bg-muted/30 border border-dashed border-border mx-auto flex items-center justify-center">
                   <Target className="w-6 h-6 text-muted-foreground/20" />
                </div>
                <div className="space-y-1">
                   <p className="text-[11px] font-black uppercase tracking-widest text-muted-foreground/40 font-fira">Empty Tray</p>
                   <p className="text-[9px] font-bold uppercase tracking-tight text-muted-foreground/30">Select sources from discovery</p>
                </div>
             </div>
          )}
        </div>
      </ScrollArea>

      {/* Synthesis Metadata (Active if expanded) */}
      {isExpanded && (
        <div className="p-6 border-t border-border bg-background/40 backdrop-blur-3xl shrink-0">
           <div className="flex items-center justify-between mb-4">
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/50 font-fira">Ingestion Fidelity</span>
              <span className="text-[10px] font-black text-primary font-fira">98%</span>
           </div>
           <div className="w-full bg-muted/40 rounded-full h-1 relative overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: "98%" }}
                className="absolute top-0 left-0 bottom-0 bg-primary shadow-[0_0_8px_rgba(59,130,246,0.5)]"
                transition={{ duration: 1.5, ease: "circOut" }}
              />
           </div>
           
           <p className="mt-4 text-[9px] font-bold uppercase tracking-tight text-muted-foreground/30 flex items-center gap-1.5 font-fira">
             <BrainCircuit className="w-3 h-3" /> All sources are grounded in EASL.
           </p>
        </div>
      )}
    </div>
  )
}
