"use client"

import React from "react"
import { motion } from "framer-motion"
import { 
  Radar, 
  PanelRightClose, 
  PanelRightOpen, 
  Plus, 
  Library, 
  FolderOpen,
  BrainCircuit,
  Settings2,
  Loader2,
  Files,
  Search,
  Hash
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/atomic/button"
import { ScrollArea } from "@/components/atomic/scroll-area"
import { Separator } from "@/components/atomic/separator"
import { ResearchNotebook } from "@/types/research"

interface SidebarScoutProps {
  activeNotebook: ResearchNotebook | undefined
  notebooks: ResearchNotebook[]
  onSelectNotebook: (id: string) => void
  onNewNotebook: () => void
}

export function SidebarScout({ 
  activeNotebook, 
  notebooks = [],
  onSelectNotebook,
  onNewNotebook
}: SidebarScoutProps) {
  const [isOpen, setIsOpen] = React.useState(true)

  return (
    <motion.div 
      initial={false}
      animate={{ width: isOpen ? 300 : 80 }}
      className={cn(
        "flex flex-col h-full bg-card/40 backdrop-blur-xl border-r border-border transition-all duration-300 relative z-20 overflow-hidden",
        !isOpen && "items-center"
      )}
    >
      {/* Header */}
      <div className={cn("p-6 flex items-center justify-between", !isOpen && "flex-col gap-6 p-4")}>
        {isOpen ? (
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
                <Radar className="w-5 h-5 text-white animate-pulse-slow" />
             </div>
             <div>
                <h4 className="text-xs font-black uppercase tracking-tighter text-foreground font-sans">Synthesis Scout</h4>
                <p className="text-[9px] font-black uppercase tracking-widest text-primary/60">Discovery Engine</p>
             </div>
          </div>
        ) : (
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center hover:bg-primary/20 transition-colors cursor-pointer" onClick={() => setIsOpen(true)}>
            <Radar className="w-5 h-5 text-primary" />
          </div>
        )}
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => setIsOpen(!isOpen)}
          className="h-8 w-8 rounded-lg hover:bg-muted/50 text-muted-foreground transition-all"
        >
          {isOpen ? <PanelRightClose className="w-4 h-4" /> : <PanelRightOpen className="w-4 h-4" />}
        </Button>
      </div>

      <ScrollArea className="flex-1 px-4">
        <div className="space-y-8 pb-10">
          {/* Active Collections Section */}
          <div className="space-y-4">
            {isOpen && (
              <div className="flex items-center justify-between px-2">
                <h5 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">Knowledge Folders</h5>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-6 w-6 rounded-md hover:text-primary transition-all"
                  onClick={onNewNotebook}
                >
                  <Plus className="w-3 h-3 text-muted-foreground/40" />
                </Button>
              </div>
            )}
            
            <div className="space-y-1.5 font-sans">
              {notebooks.map(notebook => (
                <button
                  key={notebook.id}
                  onClick={() => onSelectNotebook(notebook.id)}
                  className={cn(
                    "w-full flex items-center gap-3 p-2.5 rounded-xl transition-all border border-transparent group",
                    activeNotebook?.id === notebook.id 
                      ? "bg-primary/10 border-primary/20 text-primary shadow-sm" 
                      : "hover:bg-muted/50 text-muted-foreground/60 hover:text-foreground"
                  )}
                >
                  <div className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center transition-all",
                    activeNotebook?.id === notebook.id ? "bg-primary text-white" : "bg-muted/50 group-hover:bg-muted"
                  )}>
                    <Library className="w-4 h-4" />
                  </div>
                  {isOpen && (
                    <div className="flex-1 text-left min-w-0">
                      <p className="text-xs font-bold truncate leading-tight tracking-tight">{notebook.name}</p>
                      <p className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/40 mt-0.5">
                        {(notebook.findings || []).length} FINDINGS
                      </p>
                    </div>
                  )}
                </button>
              ))}
              
              {notebooks.length === 0 && isOpen && (
                <div className="p-8 text-center border border-dashed border-border/40 rounded-[2rem] bg-muted/5 mt-4">
                  <FolderOpen className="w-6 h-6 text-muted-foreground/20 mx-auto mb-2" />
                  <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/30 leading-relaxed uppercase tracking-widest">Vault Empty</p>
                </div>
              )}
            </div>
          </div>

          <Separator className="bg-border/10 mx-2" />

          {/* Quick Actions */}
          <div className="space-y-2">
            {isOpen && (
              <h5 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 px-2">Discovery Hub</h5>
            )}
            
            <div className="space-y-1">
                <Button variant="ghost" className={cn("w-full justify-start h-10 px-3 rounded-xl hover:bg-muted/40", !isOpen && "justify-center px-0")}>
                    <Search className="w-4 h-4 mr-3 text-muted-foreground/60" />
                    {isOpen && <span className="text-xs font-bold">Literature Search</span>}
                </Button>
                <Button variant="ghost" className={cn("w-full justify-start h-10 px-3 rounded-xl hover:bg-muted/40", !isOpen && "justify-center px-0")}>
                    <BrainCircuit className="w-4 h-4 mr-3 text-muted-foreground/60" />
                    {isOpen && <span className="text-xs font-bold">Agent Insights</span>}
                </Button>
                <Button variant="ghost" className={cn("w-full justify-start h-10 px-3 rounded-xl hover:bg-muted/40", !isOpen && "justify-center px-0")}>
                    <Hash className="w-4 h-4 mr-3 text-muted-foreground/60" />
                    {isOpen && <span className="text-xs font-bold">Semantic Map</span>}
                </Button>
            </div>
          </div>
        </div>
      </ScrollArea>
      
      {/* Footer Branding */}
      <div className={cn("p-6 border-t border-border/50", !isOpen && "p-4 flex items-center justify-center")}>
           {isOpen ? (
               <div className="flex items-center gap-2 opacity-40">
                   <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                   <span className="text-[8px] font-black uppercase tracking-[0.2em]">Research Notebook Engine</span>
               </div>
           ) : (
               <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
           )}
      </div>
    </motion.div>
  )
}
