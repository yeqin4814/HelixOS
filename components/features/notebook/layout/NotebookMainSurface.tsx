"use client"

import { motion, AnimatePresence } from "framer-motion"
import { ScrollArea } from "@/components/atomic/scroll-area"
import { Sparkles, Loader2 } from "lucide-react"
import { WikiSection, GraphData } from "@/types/research"
import { WikiSectionCard } from "../synthesis/WikiSectionCard"
import ResearchGraphSurface from "../ResearchGraphSurface"
import { cn } from "@/lib/utils"
import { handleNotebookGraphSelection } from "@/lib/notebook/research-notebook-contracts"

interface NotebookMainSurfaceProps {
  viewMode: 'WIKI' | 'GRAPH'
  sections: WikiSection[]
  activeSectionId: string | null
  activeNotebookId: string | undefined
  onUpdateSection: (notebookId: string, section: any) => void
  onDeleteSection: (id: string) => void
  scrollToSection: (id: string) => void
  onSelectFinding: (id: string) => void
  isLoadingGraph: boolean
  graphData: GraphData | null
  setViewMode: (mode: 'WIKI' | 'GRAPH') => void
}

export function NotebookMainSurface({
  viewMode,
  sections,
  activeSectionId,
  activeNotebookId,
  onUpdateSection,
  onDeleteSection,
  scrollToSection,
  onSelectFinding,
  isLoadingGraph,
  graphData,
  setViewMode
}: NotebookMainSurfaceProps) {
  return (
    <div className="flex-1 overflow-hidden relative">
      <AnimatePresence mode="wait">
        {viewMode === 'WIKI' ? (
          <motion.div 
            key="wiki-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="h-full"
          >
            <ScrollArea className="h-full">
              <div className="max-w-4xl mx-auto px-10 py-12 relative z-0 pb-40">
                <AnimatePresence mode="popLayout">
                  {sections.length > 0 ? (
                    <div className="grid grid-cols-1 gap-12">
                      {sections.map((section, idx) => (
                         <motion.div
                           key={section.id}
                           id={`wiki-${section.id}`}
                           layout
                           initial={{ opacity: 0, y: 20 }}
                           animate={{ 
                             opacity: 1, 
                             y: 0,
                             scale: activeSectionId === section.id ? 1.02 : 1,
                           }}
                           transition={{ delay: idx * 0.05 }}
                           className={cn(
                             "transition-all duration-500",
                             activeSectionId === section.id && "z-20 ring-2 ring-primary/20 rounded-3xl"
                           )}
                         >
                           <WikiSectionCard 
                            section={section} 
                            onEdit={(s) => activeNotebookId && onUpdateSection(activeNotebookId, s)}
                            onDelete={onDeleteSection}
                            onLinkClick={scrollToSection}
                          />
                         </motion.div>
                      ))}
                    </div>
                  ) : (
                     <div className="flex flex-col items-center justify-center py-40 border-2 border-dashed border-primary/10 rounded-[4rem] bg-primary/[0.01] space-y-10 group transition-all duration-1000 overflow-hidden relative">
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 blur-[120px] rounded-full animate-pulse-slow pointer-events-none" />
                        <div className="relative">
                          <div className="absolute inset-0 bg-primary/20 blur-[60px] rounded-full animate-pulse-slow" />
                          <div className="relative w-28 h-28 bg-card border border-primary/20 shadow-2xl rounded-[38px] flex items-center justify-center">
                            <Sparkles className="w-12 h-12 text-primary/30 group-hover:scale-110 group-hover:text-primary transition-all duration-700" />
                          </div>
                        </div>
                        <div className="text-center space-y-4 max-w-md relative z-10">
                           <h3 className="text-3xl font-black tracking-tighter uppercase font-fira text-foreground/90">Evolving Wiki</h3>
                           <p className="text-sm text-muted-foreground/40 font-medium leading-relaxed px-10">
                              Synthesize your grounded evidence into a compounding world model. Launch your first scout mission to begin.
                           </p>
                        </div>
                     </div>
                  )}
                </AnimatePresence>
              </div>
            </ScrollArea>
          </motion.div>
        ) : (
          <motion.div 
            key="graph-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="h-full p-10"
          >
             {isLoadingGraph ? (
               <div className="h-full flex items-center justify-center grayscale opacity-40">
                  <Loader2 className="w-8 h-8 animate-spin" />
               </div>
             ) : graphData ? (
               <ResearchGraphSurface 
                 data={graphData} 
                 onNodeClick={(id, type) => {
                    handleNotebookGraphSelection({
                      nodeId: id,
                      nodeType: type,
                      scrollToSection: (sectionId) => {
                        setViewMode('WIKI')
                        setTimeout(() => scrollToSection(sectionId), 10)
                      },
                      openFinding: onSelectFinding,
                    })
                 }}
               />
             ) : (
               <div className="h-full flex items-center justify-center">
                  <p className="text-[10px] font-black uppercase text-muted-foreground/40 tracking-[0.3em]">Mapping Knowledge Integrity...</p>
               </div>
             )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
