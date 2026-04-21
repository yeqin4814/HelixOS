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
  Trash2,
  Plus,
  Library,
  RefreshCcw
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/atomic/button"
import { Badge } from "@/components/atomic/badge"
import { ScrollArea } from "@/components/atomic/scroll-area"
import { FindingCard, NativeResearchNote, ResearchNotebook } from "@/types/research"

interface SourceTrayProps {
  activeNotebook: ResearchNotebook | undefined
  onRemoveSource: (id: string, type: 'finding' | 'note') => void
  onAddSource: () => void
  onSwitchNotebook: () => void
  onRefresh: () => void
  onToggleSourceVisibility: (id: string, visible: boolean) => void
}

export function SourceTray({ 
  activeNotebook, 
  onRemoveSource,
  onAddSource,
  onSwitchNotebook,
  onRefresh,
  onToggleSourceVisibility 
}: SourceTrayProps) {
  const [isExpanded, setIsExpanded] = useState(true)
  
  const sources = [
    ...(activeNotebook?.findings?.map(f => ({ ...f, internal_type: 'finding' as const })) || []),
    ...(activeNotebook?.nativeNotes?.map(n => ({ ...n, internal_type: 'note' as const })) || [])
  ].sort((a, b) => {
    const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0
    const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0
    return timeB - timeA
  })

  return (
    <div className={cn(
      "h-full border-r border-border/50 bg-muted/20 transition-all duration-500 ease-in-out relative flex flex-col group/tray",
      isExpanded ? "w-72" : "w-0"
    )}>
      {/* Search / Filter bar for Vault */}
      {isExpanded && (
        <div className="p-4 flex flex-col gap-4 shrink-0">
          <div className="flex items-center justify-between text-muted-foreground/30">
            <span className="text-[9px] font-black uppercase tracking-[0.3em] font-fira text-muted-foreground/30">Research Folder</span>
            <div className="flex items-center gap-1">
               <Button variant="ghost" size="icon" onClick={onRefresh} className="h-6 w-6 rounded-md hover:bg-white/5">
                 <RefreshCcw className="w-3 h-3" />
               </Button>
               <Button variant="ghost" size="icon" onClick={onAddSource} className="h-6 w-6 rounded-md hover:bg-white/5">
                 <Plus className="w-3.5 h-3.5" />
               </Button>
            </div>
          </div>
          
          <div className="relative group/search">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground/20 group-focus-within/search:text-primary transition-colors" />
             <input 
               placeholder="Filter vault..." 
               className="w-full bg-white/[0.03] border border-white/5 rounded-lg py-1.5 pl-8 pr-3 text-[10px] font-medium outline-none focus:border-primary/30 transition-all placeholder:text-muted-foreground/10"
             />
          </div>
        </div>
      )}

      {/* Source List - High Density Obsidian Style */}
      <ScrollArea className="flex-1">
        <div className={cn("px-2 py-2 space-y-0.5", !isExpanded && "hidden")}>
          <AnimatePresence mode="popLayout">
            {sources.map((source) => {
              const isFinding = source.internal_type === 'finding'
              const title = isFinding ? (source as FindingCard).title : (source as NativeResearchNote).title
              const id = source.id

              return (
                <motion.div
                  key={id}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="group relative flex items-center gap-2.5 px-3 py-1.5 rounded-md hover:bg-white/[0.04] transition-all cursor-pointer overflow-hidden"
                >
                  <div className={cn(
                    "shrink-0",
                    isFinding ? "text-indigo-400/40 group-hover:text-indigo-400" : "text-emerald-400/40 group-hover:text-emerald-400"
                  )}>
                    {isFinding ? (
                      (source as FindingCard).type === 'clinical_trial' ? <FlaskConical className="w-3.5 h-3.5" /> : <Globe className="w-3.5 h-3.5" />
                    ) : (
                      <FileText className="w-3.5 h-3.5" />
                    )}
                  </div>
                  
                  <span className="flex-1 text-[11px] font-medium text-foreground/40 group-hover:text-foreground/90 truncate transition-colors">
                    {title}
                  </span>

                  <button 
                    onClick={(e) => {
                       e.stopPropagation();
                       onRemoveSource(id, source.internal_type);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 rounded-md hover:bg-destructive/10 text-muted-foreground/20 hover:text-destructive transition-all"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </motion.div>
              )
            })}
          </AnimatePresence>

          {sources.length === 0 && (
             <div className="py-20 text-center space-y-2 opacity-10">
                <Target className="w-8 h-8 mx-auto" />
                <p className="text-[9px] font-black uppercase tracking-widest">Vault Empty</p>
             </div>
          )}
        </div>
      </ScrollArea>

      {/* Global Metadata Footer */}
      {isExpanded && (
        <div className="p-4 border-t border-border/50 bg-muted/10">
           <div className="flex items-center justify-between text-[9px] font-black uppercase tracking-widest text-muted-foreground/20">
              <span className="flex items-center gap-2">
                 <BrainCircuit className="w-3 h-3" />
                 L-Nexus Ready
              </span>
              <span>{sources.length} NODES</span>
           </div>
        </div>
      )}
      
      {/* Toggle Handle - minimalist vertical bar */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-12 bg-muted border border-border/40 rounded-full flex items-center justify-center text-muted-foreground/40 hover:text-primary hover:border-primary/30 transition-all opacity-0 group-hover/tray:opacity-100 z-50 shadow-lg"
      >
        <ChevronRight className={cn("w-3.5 h-3.5 transition-transform", isExpanded && "rotate-180")} />
      </button>
    </div>
  )
}
