"use client"

import { motion, AnimatePresence } from "framer-motion"
import { 
  BrainCircuit, 
  X, 
  ChevronRight, 
  ArrowRight, 
  Network 
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { AgentChat } from "../AgentChat"
import { Message, ResearchNotebook, SynthesisInsight } from "@/types/research"

interface IntelligenceSidebarProps {
  isOpen: boolean
  setIsOpen: (open: boolean) => void
  activeNotebookId: string | null
  activeNotebook: ResearchNotebook | undefined
  messages: Message[]
  handleSendMessage: (msg: string) => void
  synthesisResults: SynthesisInsight[]
}

export function IntelligenceSidebar({
  isOpen,
  setIsOpen,
  activeNotebookId,
  activeNotebook,
  messages,
  handleSendMessage,
  synthesisResults
}: IntelligenceSidebarProps) {
  return (
    <AnimatePresence mode="popLayout">
      {isOpen && (
        <motion.div 
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: "450px", opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          className="border-l border-border bg-card flex flex-col overflow-hidden relative shadow-2xl"
        >
          <div className="p-6 border-b border-border bg-background/50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
                <BrainCircuit className="w-4 h-4 text-primary" />
              </div>
              <h3 className="text-xs font-black uppercase tracking-widest text-foreground">Synthesis Intelligence</h3>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)} className="h-8 w-8 rounded-lg">
              <X className="w-4 h-4 text-muted-foreground/40" />
            </Button>
          </div>

          <ScrollArea className="flex-1">
             <div className="p-6 space-y-12 pb-32">
                {/* Synthesis Output */}
                {synthesisResults.length > 0 && (
                   <div className="space-y-6">
                      <div className="flex items-center justify-between px-2">
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-primary/60">Emergent Insights</h4>
                        <div className="flex items-center gap-2">
                           <div className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" />
                           <span className="text-[8px] font-black uppercase tracking-tighter text-emerald-500/80">Active Reasoning</span>
                        </div>
                      </div>
                      
                      {synthesisResults.map((insight, idx) => (
                        <motion.div 
                          key={idx}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.1 }}
                          className="bg-muted/30 border border-border/40 rounded-3xl p-6 group hover:border-primary/20 transition-all relative overflow-hidden"
                        >
                           <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-100 group-hover:text-primary transition-all pointer-events-none">
                              <Network className="w-12 h-12 rotate-12" />
                           </div>
                           <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/10 text-[9px] font-black uppercase tracking-widest text-primary mb-4">
                              <ChevronRight className="w-3 h-3" />
                              Observation {idx + 1}
                           </div>
                           <h5 className="font-bold text-lg mb-3 tracking-tight leading-snug group-hover:text-primary transition-colors">{insight.title}</h5>
                           <p className="text-[13px] text-muted-foreground/60 leading-relaxed font-medium line-clamp-3">
                              {insight.insight}
                           </p>
                           <div className="pt-6 mt-6 border-t border-border/40 flex items-center justify-between">
                              <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/40 italic">Confidence Score: {(insight.relevance ?? 0.94).toFixed(2)}</span>
                              <Button variant="ghost" size="sm" className="h-7 text-[8px] font-black uppercase p-0 px-3 rounded-lg text-primary hover:bg-primary/5">
                                 Integrate Evidence <ArrowRight className="ml-1 w-3 h-3" />
                              </Button>
                           </div>
                        </motion.div>
                      ))}
                   </div>
                )}

                <AgentChat 
                   messages={messages} 
                   onSendMessage={handleSendMessage}
                   context={activeNotebook?.name}
                   disabled={!activeNotebookId}
                />
             </div>
          </ScrollArea>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
