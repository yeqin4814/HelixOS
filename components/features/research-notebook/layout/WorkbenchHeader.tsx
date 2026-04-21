"use client"

import { Button } from "@/components/atomic/button"
import { 
  Layers, 
  Loader2, 
  BrainCircuit, 
  Layout,
  ChevronDown,
  Plus,
  Check
} from "lucide-react"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/atomic/tooltip"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/atomic/dropdown-menu"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"
import { ResearchNotebook } from "@/types/research"

interface WorkbenchHeaderProps {
  notebooks: ResearchNotebook[]
  activeNotebookId: string | null
  setActiveNotebook: (id: string) => void
  isLoading: boolean
  workbenchView: 'grid' | 'graph'
  setWorkbenchView: (view: 'grid' | 'graph') => void
  handleSynthesize: () => void
  isThinking: boolean
  focusMode: 'standard' | 'immersion'
  setFocusMode: (mode: 'standard' | 'immersion') => void
  setIsNewNotebookDialogOpen: (open: boolean) => void
}

export function WorkbenchHeader({
  notebooks,
  activeNotebookId,
  setActiveNotebook,
  isLoading,
  workbenchView,
  setWorkbenchView,
  handleSynthesize,
  isThinking,
  focusMode,
  setFocusMode,
  setIsNewNotebookDialogOpen
}: WorkbenchHeaderProps) {
  return (
    <div className="h-16 border-b border-border bg-background/40 backdrop-blur-md px-6 flex items-center justify-between">
      <div className="flex items-center gap-6">
         <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
              <Layers className="w-4 h-4 text-white" />
            </div>
            <h2 className="text-sm font-black uppercase tracking-widest text-foreground">Synthesis Workbench</h2>
         </div>
         
         {/* Notebook Switcher */}
         <div className="flex items-center gap-3 pl-6 border-l border-border group/header transition-all hover:bg-muted/5 py-1.5 px-3 rounded-2xl">
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] font-black uppercase tracking-tighter text-muted-foreground/30">Active Workspace</span>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-primary/60 uppercase tracking-tight">Density</span>
                <div className="w-16 h-4 bg-muted/20 rounded-md relative overflow-hidden">
                  <svg width="64" height="16" viewBox="0 0 64 16" className="absolute inset-0">
                    <motion.path
                      d="M0 8 L8 12 L16 4 L24 14 L32 6 L40 10 L48 2 L56 12 L64 8"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      className="text-primary/40"
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{ 
                        pathLength: 1, 
                        opacity: 1,
                        y: [0, -1, 0]
                      }}
                      transition={{ 
                        duration: 2, 
                        repeat: Infinity,
                        y: { duration: 3, repeat: Infinity, ease: "easeInOut" }
                      }}
                    />
                  </svg>
                </div>
              </div>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  className={cn(
                    "h-8 px-3 rounded-xl text-xs font-black uppercase tracking-widest transition-colors flex items-center gap-2",
                    activeNotebookId ? "text-primary hover:text-primary/80" : "text-muted-foreground/50 hover:text-muted-foreground/70"
                  )}
                >
                  {activeNotebookId 
                    ? notebooks.find(c => c.id === activeNotebookId)?.name?.toUpperCase() || "SELECTED"
                    : "Select Notebook"
                  }
                  <ChevronDown className="w-3 h-3 opacity-50" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-64 rounded-2xl p-2 bg-background border-border backdrop-blur-xl shadow-premium">
                <p className="px-3 py-2 text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground/50">Notebooks</p>
                {notebooks.map(c => (
                  <DropdownMenuItem 
                    key={c.id}
                    onClick={() => setActiveNotebook(c.id)}
                    className={cn(
                      "gap-3 rounded-xl font-bold text-[11px] uppercase tracking-wider h-10 px-3 cursor-pointer",
                      activeNotebookId === c.id && "bg-primary/5 text-primary"
                    )}
                  >
                    {activeNotebookId === c.id && <Check className="w-3 h-3 text-primary" />}
                    {c.name}
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator className="my-1 bg-border/50" />
                <DropdownMenuItem 
                  onClick={() => setIsNewNotebookDialogOpen(true)}
                  className="gap-3 rounded-xl font-bold text-[11px] uppercase tracking-wider h-10 px-3 text-primary cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> New Notebook
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            {isLoading && <Loader2 className="w-3 h-3 animate-spin text-primary/60" />}
         </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center bg-muted/60 p-1 rounded-xl border border-border/50">
           <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setWorkbenchView('grid')}
            className={cn(
              "h-8 px-4 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
              workbenchView === 'grid' ? "bg-background text-primary shadow-sm" : "text-muted-foreground/50"
            )}
           >
             Grid View
           </Button>
           <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setWorkbenchView('graph')}
            className={cn(
              "h-8 px-4 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
              workbenchView === 'graph' ? "bg-background text-primary shadow-sm" : "text-muted-foreground/50"
            )}
           >
             KT View
           </Button>
        </div>

        <div className="h-4 w-px bg-border mx-2" />

        <Button 
          variant="outline" 
          size="sm" 
          onClick={handleSynthesize}
          disabled={!activeNotebookId || isThinking}
          className="h-9 rounded-xl font-black text-[9px] uppercase tracking-widest px-6 border-primary/20 bg-primary/5 text-primary hover:bg-primary/10 hover:text-primary shadow-sm transition-all active:scale-95"
        >
          {isThinking ? (
            <>
              <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" /> Analyzing...
            </>
          ) : (
            <>
              <BrainCircuit className="w-3.5 h-3.5 mr-2" /> Meta-Synthesis
            </>
          )}
        </Button>
        
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon" 
                className={cn("h-9 w-9 rounded-xl", focusMode === 'immersion' && "bg-primary/5 text-primary")}
                onClick={() => setFocusMode(focusMode === 'immersion' ? 'standard' : 'immersion')}
              >
                <Layout className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Focus Mode</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </div>
  )
}
