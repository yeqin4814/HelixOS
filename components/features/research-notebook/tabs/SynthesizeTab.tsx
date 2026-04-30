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
import { Button } from "@/components/atomic/button"
import { Badge } from "@/components/atomic/badge"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/atomic/dialog"
import { Input } from "@/components/atomic/input"
import { Textarea } from "@/components/atomic/textarea"
import { useState } from "react"
import { AgentChat } from "../AgentChat"
import { WikiSurface } from "../synthesis/WikiSurface"
import { KnowledgeGraph } from "../KnowledgeGraph"
import { Message, ResearchNotebook, SynthesisInsight } from "@/types/research"

interface SynthesizeTabProps {
  activeNotebook: ResearchNotebook | undefined
  activeNotebookId: string | null
  handleSynthesize: () => void
  handleWikiAgentAction: (agentId: string) => void
  handleDeleteWikiSection: (sectionId: string) => void
  handleUpdateWikiSection: (notebookId: string, section: any) => void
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
  handleWikiAgentAction,
  handleDeleteWikiSection,
  handleUpdateWikiSection,
  isThinking,
  synthesisResults,
  messages,
  handleSendMessage,
  onNavigateToDiscover,
}: SynthesizeTabProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [newSectionTitle, setNewSectionTitle] = useState("")
  const [newSectionContent, setNewSectionContent] = useState("")
  const [viewMode, setViewMode] = useState<'wiki' | 'network'>('wiki')

  const onSaveNewSection = async () => {
    if (!activeNotebookId) return
    await handleUpdateWikiSection(activeNotebookId, {
      title: newSectionTitle,
      content: newSectionContent,
      sourceIds: [] // Manual sections start empty
    })
    setIsAddDialogOpen(false)
    setNewSectionTitle("")
    setNewSectionContent("")
  }

  const evidenceCount = activeNotebook?.findings?.length || 0

  return (
    <div className="flex">
      {/* Left: Synthesis Results (60%) */}
      <div className="flex-[3] border-r border-border flex flex-col">
        {/* Header */}
        <div className="border-b border-border bg-slate-50 dark:bg-slate-900 px-8 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
              <BrainCircuit className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-black tracking-tight font-fira text-foreground">Meta-Synthesis</h2>
              <p className="text-[10px] font-black uppercase tracking-[0.15em] text-muted-foreground/60 font-fira">
                {activeNotebook?.name || "No Notebook"} • {evidenceCount} Notebook Nodes
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex bg-muted/30 p-1 rounded-xl border border-border/40 mr-4">
              <button
                onClick={() => setViewMode('wiki')}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
                  viewMode === 'wiki' ? "bg-background text-primary shadow-sm" : "text-muted-foreground hover:bg-background/40"
                }`}
              >
                Wiki
              </button>
              <button
                onClick={() => setViewMode('network')}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
                  viewMode === 'network' ? "bg-background text-primary shadow-sm" : "text-muted-foreground hover:bg-background/40"
                }`}
              >
                Network
              </button>
            </div>
            <Button
              onClick={handleSynthesize}
              disabled={!activeNotebookId || isThinking || evidenceCount === 0}
              className="rounded-xl h-10 px-8 bg-primary text-white text-[11px] font-black uppercase tracking-[0.15em] shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all font-fira"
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
        </div>

        {/* Results Content */}
        <div className="px-8 pb-32 flex-1 flex flex-col min-h-0">
          {viewMode === 'wiki' ? (
            <WikiSurface 
              notebook={activeNotebook}
              onAddSection={() => setIsAddDialogOpen(true)}
              onEditSection={(section) => handleUpdateWikiSection(activeNotebookId!, section)}
              onDeleteSection={(sectionId) => handleDeleteWikiSection(sectionId)}
              onAgentAction={(agentId) => handleWikiAgentAction(agentId)}
              isThinking={isThinking}
            />
          ) : (
            <div className="flex-1 mt-6 rounded-[2.5rem] border border-border/40 overflow-hidden relative group">
                <KnowledgeGraph 
                   data={activeNotebook?.findings || []} 
                   edges={activeNotebook?.graphData?.links || []}
                   className="w-full h-full"
                />
                <div className="absolute bottom-6 left-6 flex items-center gap-3">
                   <div className="bg-white dark:bg-slate-800 border border-border rounded-2xl p-4 shadow-xl">
                      <p className="text-[10px] font-black uppercase tracking-widest text-primary mb-2">Network Expansion</p>
                      <Button size="sm" className="h-8 text-[9px] font-black uppercase tracking-widest gap-2 bg-primary/10 text-primary border border-primary/20 hover:bg-primary hover:text-white transition-all">
                        <Network className="w-3 h-3" /> Infer Latent Links
                      </Button>
                   </div>
                </div>
            </div>
          )}
        </div>
      </div>

      {/* Right: Intelligence Chat (40%) */}
      <div className="flex-[2] flex flex-col bg-slate-50 dark:bg-slate-900/30">
        <div className="p-6 border-b border-border bg-background/50 flex items-center gap-3 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20">
            <BrainCircuit className="w-4 h-4 text-primary" />
          </div>
          <div>
            <h3 className="text-xs font-black uppercase tracking-[0.15em] text-foreground font-fira">Intelligence Chat</h3>
            <p className="text-[9px] font-black uppercase tracking-[0.1em] text-muted-foreground/60 font-fira">Ask questions about your evidence</p>
          </div>
        </div>

        <div className="p-6 pb-32">
          <AgentChat
            messages={messages}
            onSendMessage={handleSendMessage}
            context={activeNotebook?.name}
            disabled={!activeNotebookId}
          />
        </div>
      </div>
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="sm:max-w-[600px] bg-background border-border/60 shadow-2xl rounded-3xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black tracking-tight font-fira">New Synthesis Section</DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground/60 font-medium">
              Create a custom section to document your research observations manually.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-8">
            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/60 font-fira ml-1">Section Title</label>
              <Input 
                placeholder="e.g. Mechanism of Action Summary" 
                value={newSectionTitle}
                onChange={(e) => setNewSectionTitle(e.target.value)}
                className="h-12 rounded-xl border-border/60 bg-muted/20 focus:ring-primary/20 transition-all font-fira font-black"
              />
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/60 font-fira ml-1">Observations & Content (Markdown)</label>
              <Textarea 
                placeholder="Synthesize your findings here..." 
                className="min-h-[250px] rounded-xl border-border/60 bg-muted/20 focus:ring-primary/20 transition-all resize-none font-medium leading-relaxed"
                value={newSectionContent}
                onChange={(e) => setNewSectionContent(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="ghost" onClick={() => setIsAddDialogOpen(false)} className="rounded-xl px-6 h-11 text-[11px] font-black uppercase tracking-widest font-fira hover:bg-muted/50">Cancel</Button>
            <Button 
               onClick={onSaveNewSection}
               className="rounded-xl px-10 h-11 bg-primary hover:bg-primary/90 text-white shadow-lg text-[11px] font-black uppercase tracking-[0.15em] font-fira"
               disabled={!newSectionTitle || !newSectionContent}
            >
              Publish Section
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
