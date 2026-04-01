"use client"

import { motion } from "framer-motion"
import {
  BrainCircuit,
  Network,
  ChevronRight,
  ArrowRight,
  Sparkles,
  Search,
  Loader2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { AgentChat } from "../AgentChat"
import { Message, ResearchNotebook, SynthesisInsight } from "@/types/research"

interface SynthesizeTabProps {
  activeNotebook: ResearchNotebook | undefined
  activeNotebookId: string | null
  handleSynthesize: () => void
  isThinking: boolean
  synthesisResults: SynthesisInsight[]
  messages: Message[]
  handleSendMessage: (msg: string) => void
  onNavigateToDiscover: () => void
}

export function SynthesizeTab({
  activeNotebook,
  activeNotebookId,
  handleSynthesize,
  isThinking,
  synthesisResults,
  messages,
  handleSendMessage,
  onNavigateToDiscover,
}: SynthesizeTabProps) {
  const evidenceCount = activeNotebook?.findings?.length || 0

  return (
    <div className="h-full flex">
      {/* Left: Synthesis Results (60%) */}
      <div className="flex-[3] border-r border-border flex flex-col">
        {/* Header */}
        <div className="border-b border-border bg-background/60 backdrop-blur-xl px-8 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
              <BrainCircuit className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-black tracking-tight">Meta-Synthesis</h2>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">
                {activeNotebook?.name || "No Notebook"} • {evidenceCount} Notebook Nodes
              </p>
            </div>
          </div>

          <Button
            onClick={handleSynthesize}
            disabled={!activeNotebookId || isThinking || evidenceCount === 0}
            className="rounded-xl h-10 px-8 bg-primary text-white text-[11px] font-black uppercase tracking-widest shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
          >
            {isThinking ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Analyzing...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" /> Run Synthesis
              </>
            )}
          </Button>
        </div>

        {/* Results Content */}
        <ScrollArea className="flex-1">
          <div className="max-w-3xl mx-auto px-8 py-8 space-y-6">
            {synthesisResults.length > 0 ? (
              <>
                <div className="flex items-center gap-2 px-2">
                  <h4 className="text-[11px] font-black uppercase tracking-widest text-primary/60">Emergent Insights</h4>
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[10px] font-black uppercase tracking-tighter text-emerald-500/80">Active Reasoning</span>
                  </div>
                </div>

                {synthesisResults.map((insight, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="bg-card border border-border/60 rounded-3xl p-8 group hover:border-primary/20 transition-all relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 p-3 opacity-5 group-hover:opacity-20 transition-all pointer-events-none">
                      <Network className="w-16 h-16 rotate-12" />
                    </div>

                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/10 text-[9px] font-black uppercase tracking-widest text-primary mb-4">
                      <ChevronRight className="w-3 h-3" /> Observation {idx + 1}
                    </div>

                    <h5 className="font-bold text-xl mb-3 tracking-tight leading-snug group-hover:text-primary transition-colors">
                      {insight.title}
                    </h5>
                    <p className="text-sm text-muted-foreground/70 leading-relaxed font-medium">
                      {insight.insight}
                    </p>

                    <div className="pt-6 mt-6 border-t border-border/40 flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50 italic">
                        Confidence: {(insight.relevance ?? 0.94).toFixed(2)}
                      </span>
                      <Button variant="ghost" size="sm" className="h-8 text-[10px] font-black uppercase px-4 rounded-xl text-primary hover:bg-primary/5">
                        Integrate Evidence <ArrowRight className="ml-2 w-3 h-3" />
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </>
            ) : evidenceCount > 0 ? (
              /* Ready to synthesize */
              <div className="flex flex-col items-center justify-center py-24 space-y-8">
                <div className="relative">
                  <div className="absolute inset-0 bg-primary/20 blur-[80px] rounded-full animate-pulse" />
                  <div className="relative w-24 h-24 bg-background border border-border rounded-[2rem] flex items-center justify-center shadow-xl">
                    <BrainCircuit className="w-10 h-10 text-primary" />
                  </div>
                </div>
                <div className="space-y-3 text-center max-w-md">
                  <h3 className="text-2xl font-black tracking-tight">Ready for Synthesis</h3>
                  <p className="text-sm text-muted-foreground/60 leading-relaxed">
                    You have <strong>{evidenceCount} evidence nodes</strong> in <strong>{activeNotebook?.name}</strong>. 
                    Click <strong>Run Synthesis</strong> to generate emergent insights from your collected research.
                  </p>
                </div>
              </div>
            ) : (
              /* No evidence */
              <div className="flex flex-col items-center justify-center py-24 space-y-8">
                <div className="relative p-10 bg-background rounded-[2.5rem] border border-border shadow-xl">
                  <Search className="w-12 h-12 text-muted-foreground/20" />
                </div>
                <div className="space-y-3 text-center max-w-md">
                  <h3 className="text-xl font-black tracking-tight">No Evidence to Synthesize</h3>
                  <p className="text-sm text-muted-foreground/60 leading-relaxed">
                    Go to the <strong>Discover</strong> tab to search and collect evidence first.
                  </p>
                </div>
                <Button
                  onClick={onNavigateToDiscover}
                  variant="outline"
                  className="rounded-2xl px-8 h-12 border-primary/20 text-primary font-black uppercase tracking-widest text-[11px] hover:bg-primary/5"
                >
                  <Search className="w-4 h-4 mr-2" /> Go to Discover
                </Button>
              </div>
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Right: Intelligence Chat (40%) */}
      <div className="flex-[2] flex flex-col bg-card/50">
        <div className="p-6 border-b border-border bg-background/50 flex items-center gap-3 shrink-0">
          <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
            <BrainCircuit className="w-4 h-4 text-primary" />
          </div>
          <div>
            <h3 className="text-xs font-black uppercase tracking-widest text-foreground">Intelligence Chat</h3>
            <p className="text-[9px] font-black uppercase tracking-tighter text-muted-foreground/60">Ask questions about your evidence</p>
          </div>
        </div>

        <ScrollArea className="flex-1">
          <div className="p-6 pb-32">
            <AgentChat
              messages={messages}
              onSendMessage={handleSendMessage}
              context={activeNotebook?.name}
              disabled={!activeNotebookId}
            />
          </div>
        </ScrollArea>
      </div>
    </div>
  )
}
