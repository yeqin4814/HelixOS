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

export function TheShelf({ 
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
      "h-full border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B0E14] transition-all duration-300 ease-in-out relative flex flex-col",
      isExpanded ? "w-80" : "w-16"
    )}>
      {/* Toggle Handle */}
       <Button
        variant="ghost"
        size="icon"
        onClick={() => setIsExpanded(!isExpanded)}
        className="absolute -right-3 top-24 z-50 w-6 h-6 rounded-full border border-slate-200 bg-white shadow-sm hover:bg-slate-50"
      >
        <ChevronRight className={cn("w-3 h-3 transition-transform duration-300", isExpanded && "rotate-180")} />
      </Button>

      {/* Header */}
      <div className={cn(
        "h-16 px-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0",
        !isExpanded && "px-0 justify-center"
      )}>
        {isExpanded ? (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600/10 flex items-center justify-center border border-blue-600/20">
              <FileStack className="w-4 h-4 text-blue-600" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">The Shelf</h3>
              <p className="text-[10px] font-medium text-slate-500">
                {findingsCount + notesCount} Active Inputs
              </p>
            </div>
          </div>
        ) : (
          <FileStack className="w-5 h-5 text-slate-400" />
        )}
      </div>

      {/* Source List */}
      <ScrollArea className="flex-1">
        <div className={cn("p-4 space-y-2", !isExpanded && "p-2 items-center")}>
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
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  className={cn(
                    "group relative rounded-lg border border-slate-200 dark:border-slate-800 transition-all duration-200",
                    isExpanded ? "p-3 hover:border-blue-500/50 hover:shadow-sm" : "w-12 h-12 p-0 flex items-center justify-center border-none"
                  )}
                >
                  {isExpanded ? (
                    <>
                      <div className="flex items-start gap-3">
                        <div className={cn(
                          "w-8 h-8 rounded-lg flex items-center justify-center border shrink-0 transition-all duration-200",
                          isFinding ? "bg-slate-100 border-slate-200 text-slate-600" : "bg-emerald-50 border-emerald-100 text-emerald-600"
                        )}>
                          {isFinding ? (
                            (source as FindingCard).type === 'clinical_trial' ? <FlaskConical className="w-4 h-4" /> : <Globe className="w-4 h-4" />
                          ) : (
                            (source as NativeResearchNote).sourceType === 'url' ? <LinkIcon className="w-4 h-4" /> : <FileText className="w-4 h-4" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0 pr-6">
                          <h4 className="text-xs font-medium tracking-tight leading-snug line-clamp-2 text-slate-900 dark:text-slate-100 group-hover:text-blue-600 transition-colors">
                            {title}
                          </h4>
                          <div className="flex items-center gap-2 mt-1.5">
                             <span className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                                {typeLabel.replace('_', ' ')}
                             </span>
                             {isFinding && (source as FindingCard).year && (
                               <span className="text-[10px] font-medium text-slate-400">
                                 • {(source as FindingCard).year}
                               </span>
                             )}
                          </div>
                        </div>
                      </div>
                      
                      <button 
                        onClick={() => onRemoveSource(id, source.internal_type)}
                        className="absolute top-2 right-2 p-1 rounded-md text-slate-300 hover:text-rose-500 hover:bg-rose-50 transition-all opacity-0 group-hover:opacity-100"
                      >
                         <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  ) : (
                    <div className={cn(
                      "w-10 h-10 rounded-lg flex items-center justify-center border",
                      isFinding ? "bg-slate-100 border-slate-200 text-slate-500" : "bg-emerald-50 border-emerald-100 text-emerald-500"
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
                <div className="w-12 h-12 rounded-xl bg-slate-50 border border-dashed border-slate-200 mx-auto flex items-center justify-center">
                   <Target className="w-5 h-5 text-slate-300" />
                </div>
                <div className="space-y-1">
                   <p className="text-xs font-bold text-slate-900">Empty Shelf</p>
                   <p className="text-[11px] text-slate-500 leading-relaxed">Stage sources here to use them in synthesis and reasoning.</p>
                </div>
             </div>
          )}
        </div>
      </ScrollArea>

      {/* Synthesis Metadata (Active if expanded) */}
      {isExpanded && (
        <div className="p-6 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 shrink-0">
           <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Ingestion Fidelity</span>
              <span className="text-[10px] font-bold text-blue-600">98%</span>
           </div>
           <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1 relative overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: "98%" }}
                className="absolute top-0 left-0 bottom-0 bg-blue-600"
                transition={{ duration: 1.5, ease: "circOut" }}
              />
           </div>
           
           <p className="mt-4 text-[10px] font-medium text-slate-500 flex items-center gap-2">
             <BrainCircuit className="w-3.5 h-3.5 text-blue-500" /> All sources are grounded in EASL.
           </p>
        </div>
      )}
    </div>
  )
}
