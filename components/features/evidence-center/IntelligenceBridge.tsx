"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  BrainCircuit, 
  Search, 
  X, 
  Zap, 
  Sparkles, 
  ArrowRight, 
  FlaskConical,
  Database,
  Network,
  BookOpen
} from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/atomic/dialog"
import { Button } from "@/components/atomic/button"
import { Input } from "@/components/atomic/input"
import { Badge } from "@/components/atomic/badge"
import { ScrollArea } from "@/components/atomic/scroll-area"
import { cn } from "@/lib/utils"
import { listNativeNotebooks } from "@/lib/actions/research/native-notebook-actions"
import { ResearchNotebook, FindingCard } from "@/types/research"

interface IntelligenceBridgeProps {
  isOpen: boolean
  onClose: () => void
  onImportConcept: (concept: { title: string; content: string; type: string }) => void
}

export function IntelligenceBridge({ isOpen, onClose, onImportConcept }: IntelligenceBridgeProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [notebooks, setNotebooks] = useState<ResearchNotebook[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [selectedNotebookId, setSelectedNotebookId] = useState<string | null>(null)
  const [results, setResults] = useState<FindingCard[]>([])

  useEffect(() => {
    if (isOpen) {
      loadNotebooks()
    }
  }, [isOpen])

  async function loadNotebooks() {
    setIsLoading(true)
    try {
      const res = await listNativeNotebooks()
      if (res.success && res.data) {
        setNotebooks(res.data)
        if (res.data.length > 0) setSelectedNotebookId(res.data[0].id)
      }
    } catch (error) {
      console.error("Failed to load notebooks for bridge", error)
    } finally {
      setIsLoading(false)
    }
  }

  const activeNotebook = notebooks.find(n => n.id === selectedNotebookId)
  const filteredFindings = activeNotebook?.findings?.filter(f => 
    f.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    f.findings.toLowerCase().includes(searchQuery.toLowerCase())
  ) || []

  const wikiSections = activeNotebook?.wikiSections?.filter(s => 
    s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.content.toLowerCase().includes(searchQuery.toLowerCase())
  ) || []

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[900px] max-h-[85vh] bg-[#0A0B10]/95 backdrop-blur-3xl border-border/40 shadow-2xl rounded-[2.5rem] p-0 overflow-hidden flex flex-col">
        {/* Aesthetic Header */}
        <div className="p-8 border-b border-white/5 bg-gradient-to-br from-primary/10 via-transparent to-transparent">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center border border-primary/30 shadow-[0_0_20px_rgba(var(--primary-rgb),0.2)]">
                <BrainCircuit className="w-6 h-6 text-primary" />
              </div>
              <div>
                <DialogTitle className="text-2xl font-black tracking-tight text-white font-fira uppercase">Literature Intelligence Bridge</DialogTitle>
                <DialogDescription className="text-xs font-black uppercase tracking-[0.2em] text-primary/60 mt-1">
                  Tapping into the Scientific Second Brain
                </DialogDescription>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full hover:bg-white/5 text-white/40">
              <X className="w-5 h-5" />
            </Button>
          </div>

          <div className="grid grid-cols-[1fr_200px] gap-4">
            <div className="relative group">
               <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-focus-within:text-primary transition-colors" />
               <Input 
                 placeholder="Search Knowledge Base for concepts, designs, or hypotheses..." 
                 className="h-12 pl-12 rounded-xl bg-white/5 border-white/10 text-white placeholder:text-white/20 focus:ring-primary/20 focus:border-primary/40 transition-all font-medium"
                 value={searchQuery}
                 onChange={(e) => setSearchQuery(e.target.value)}
               />
            </div>
            <div className="flex gap-2 p-1 bg-white/5 rounded-xl border border-white/10">
               {notebooks.slice(0, 2).map(nb => (
                 <button
                   key={nb.id}
                   onClick={() => setSelectedNotebookId(nb.id)}
                   className={cn(
                     "flex-1 px-3 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                     selectedNotebookId === nb.id ? "bg-primary text-white shadow-lg" : "text-white/40 hover:text-white"
                   )}
                 >
                   {nb.name.split(' ')[0]}
                 </button>
               ))}
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-hidden flex flex-row">
          {/* Left: Results Feed */}
          <div className="flex-1 border-r border-white/5">
            <ScrollArea className="h-full">
              <div className="p-8 space-y-8 pb-32">
                {/* Wiki Sections (Concepts/Hypotheses) */}
                {wikiSections.length > 0 && (
                  <section>
                    <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary/40 mb-6 flex items-center gap-3">
                      <Sparkles className="w-3 h-3" />
                      Synthesized Concepts
                      <div className="flex-1 h-px bg-white/5" />
                    </h4>
                    <div className="grid grid-cols-1 gap-4">
                      {wikiSections.map((section) => (
                        <IntelligenceCard 
                          key={section.id}
                          title={section.title}
                          content={section.content}
                          type="concept"
                          onImport={() => onImportConcept({ title: section.title, content: section.content, type: 'concept' })}
                        />
                      ))}
                    </div>
                  </section>
                )}

                {/* Evidence Findings */}
                {filteredFindings.length > 0 && (
                  <section>
                    <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-500/40 mb-6 flex items-center gap-3">
                      <Database className="w-3 h-3" />
                      Evidence Nodes
                      <div className="flex-1 h-px bg-white/5" />
                    </h4>
                    <div className="grid grid-cols-1 gap-4">
                      {filteredFindings.map((finding) => (
                        <IntelligenceCard 
                          key={finding.id}
                          title={finding.title}
                          content={finding.findings}
                          type="evidence"
                          source={finding.source}
                          onImport={() => onImportConcept({ title: finding.title, content: finding.findings, type: 'evidence' })}
                        />
                      ))}
                    </div>
                  </section>
                )}

                {!isLoading && wikiSections.length === 0 && filteredFindings.length === 0 && (
                  <div className="py-20 text-center space-y-4 opacity-40">
                    <BookOpen className="w-12 h-12 text-white/20 mx-auto" />
                    <p className="text-xs font-black uppercase tracking-widest text-white">No intelligence mapped to query</p>
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>

          {/* Right: Quick Insights / Context */}
          <div className="w-72 bg-white/[0.02] p-8 flex flex-col gap-8">
             <div>
                <h5 className="text-[9px] font-black uppercase tracking-widest text-white/20 mb-4">Bridge Insights</h5>
                <div className="space-y-4">
                   <div className="p-4 rounded-xl bg-primary/5 border border-primary/10">
                      <p className="text-[11px] text-primary font-bold leading-relaxed italic">
                        "Integrating notebook findings directly into PICO definitions reduces concept drift and improves regulatory alignment."
                      </p>
                   </div>
                   <div className="flex items-center gap-3 text-[10px] text-white/40">
                      <Network className="w-3.5 h-3.5" />
                      <span>{notebooks.length} Vaults Connected</span>
                   </div>
                </div>
             </div>

             <div className="mt-auto">
                <Button className="w-full h-12 rounded-xl bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-[0.2em] text-white hover:bg-white/10">
                   Analyze Relationship
                </Button>
             </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function IntelligenceCard({ title, content, type, source, onImport }: { 
  title: string; 
  content: string; 
  type: 'concept' | 'evidence';
  source?: string;
  onImport: () => void;
}) {
  return (
    <div className="group p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-primary/40 hover:bg-white/[0.08] transition-all cursor-pointer relative overflow-hidden">
      <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
         <Button 
           size="sm" 
           onClick={(e) => { e.stopPropagation(); onImport(); }}
           className="h-8 rounded-lg bg-primary text-white text-[9px] font-black uppercase tracking-widest px-3"
         >
           Import <ArrowRight className="w-3 h-3 ml-2" />
         </Button>
      </div>
      
      <div className="flex items-center gap-3 mb-4">
        <Badge variant="outline" className={cn(
          "text-[8px] font-black uppercase tracking-widest border-none",
          type === 'concept' ? "bg-primary/20 text-primary" : "bg-emerald-500/20 text-emerald-500"
        )}>
          {type}
        </Badge>
        {source && <span className="text-[9px] font-black uppercase tracking-widest text-white/20">{source}</span>}
      </div>

      <h4 className="text-base font-black text-white group-hover:text-primary transition-colors mb-2 font-fira">{title}</h4>
      <p className="text-[12px] text-white/40 line-clamp-2 leading-relaxed font-medium">
        {content}
      </p>
    </div>
  )
}
