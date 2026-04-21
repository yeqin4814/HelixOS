"use client"

import { 
  Plus, 
  ChevronDown, 
  FolderOpen,
  Notebook as NotebookIcon,
  Search,
  Check
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/atomic/dropdown-menu"
import { Button } from "@/components/atomic/button"
import { ResearchNotebook } from "@/types/research"
import { cn } from "@/lib/utils"

interface NotebookSelectorProps {
  notebooks: ResearchNotebook[]
  activeNotebookId: string | null
  setActiveNotebookId: (id: string | null) => void
  onNewNotebook: () => void
}

export function NotebookSelector({
  notebooks,
  activeNotebookId,
  setActiveNotebookId,
  onNewNotebook,
}: NotebookSelectorProps) {
  const activeNotebook = notebooks.find(c => c.id === activeNotebookId)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="ghost" 
          className={cn(
            "h-10 px-4 rounded-xl flex items-center gap-2 transition-all border border-transparent shadow-sm",
            activeNotebook ? "bg-primary/5 border-primary/30 hover:bg-primary/10" : "bg-muted/40 hover:bg-muted/60"
          )}
        >
          {activeNotebook ? (
            <>
              <div className="w-2 h-2 rounded-full bg-primary shadow-[0_0_8px_rgba(4,96,169,0.5)]" />
              <span className="text-[10px] font-black uppercase tracking-[0.15em] text-primary font-fira">
                {activeNotebook.name}
              </span>
            </>
          ) : (
            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/40 font-fira">
              Select Notebook
            </span>
          )}
          <ChevronDown className="w-3.5 h-3.5 text-muted-foreground/40" />
        </Button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent align="end" className="w-[280px] rounded-2xl p-2 border-border/80 shadow-premium backdrop-blur-xl bg-background/95">
        <DropdownMenuLabel className="px-3 py-2 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/50 font-fira">
          PROJECT REPOSITORY
        </DropdownMenuLabel>
        
        <DropdownMenuSeparator className="bg-border/40 my-1" />
        
        <div className="max-h-[400px] overflow-y-auto space-y-1 pr-1 custom-scrollbar">
          {notebooks.length > 0 ? (
            <>
              {notebooks.map((nb) => (
                <DropdownMenuItem
                  key={nb.id}
                  onClick={() => setActiveNotebookId(nb.id)}
                  className={cn(
                    "rounded-xl px-3 py-2.5 flex items-center justify-between cursor-pointer transition-all",
                    activeNotebookId === nb.id 
                      ? "bg-primary text-white hover:bg-primary/90" 
                      : "hover:bg-muted text-muted-foreground"
                  )}
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    <NotebookIcon className={cn("w-4 h-4", activeNotebookId === nb.id ? "text-white" : "text-muted-foreground/50")} />
                    <div className="flex flex-col min-w-0">
                      <span className={cn("text-[11px] font-bold truncate font-fira", activeNotebookId === nb.id && "font-black")}>{nb.name}</span>
                      <span className={cn("text-[9px] font-medium opacity-60 font-fira", activeNotebookId === nb.id && "text-white/80")}>
                        {nb.findings?.length || 0} EVIDENCE NODES
                      </span>
                    </div>
                  </div>
                  {activeNotebookId === nb.id && (
                    <Check className="w-3.5 h-3.5 text-white shrink-0" />
                  )}
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator className="bg-border/20 my-1" />
              <DropdownMenuItem 
                onClick={(e) => {
                  e.preventDefault()
                  onNewNotebook()
                }}
                className="rounded-xl px-3 py-2.5 flex items-center gap-3 cursor-pointer bg-primary/10 text-primary hover:bg-primary/20 transition-all font-black uppercase tracking-widest text-[10px] font-fira"
              >
                <Plus className="w-3.5 h-3.5" />
                CREATE NEW REPOSITORY
              </DropdownMenuItem>
            </>
          ) : (
            <div className="px-6 py-8 text-center space-y-4">
              <div className="w-12 h-12 rounded-[1.25rem] bg-muted/40 flex items-center justify-center mx-auto border border-dashed border-border">
                <FolderOpen className="w-6 h-6 text-muted-foreground/20" />
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest font-fira">No Repositories Active</p>
                <p className="text-[9px] font-medium text-muted-foreground/40 px-4">Initialize a new secure synthesis space to start collecting evidence.</p>
              </div>
              <Button 
                onClick={(e) => {
                  e.preventDefault()
                  onNewNotebook()
                }}
                className="w-full rounded-2xl h-11 bg-primary text-white hover:bg-primary/90 transition-all font-black uppercase tracking-widest text-[10px] gap-3 font-fira"
              >
                <Plus className="w-4 h-4" />
                Initialize Repository
              </Button>
            </div>
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
