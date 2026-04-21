"use client"

import { motion } from "framer-motion"
import { 
  BrainCircuit, 
  Database, 
  Loader2, 
  RefreshCcw, 
  Sparkles 
} from "lucide-react"
import { Button } from "@/components/atomic/button"
import { ResearchNotebook } from "@/types/research"

interface NotebookHeaderProps {
  activeNotebook: ResearchNotebook | undefined
  notebooks: ResearchNotebook[]
  isSyncing: boolean
  isThinking: boolean
  isCompounding: boolean
  isSearching: boolean
  viewMode: 'WIKI' | 'GRAPH'
  handleSyncToFolder: () => void
  handleCompound: () => void
  handleLatentDiscovery: () => void
  onNewNotebook: () => void
  onSelectNotebook: (id: string) => void
}

export function NotebookHeader({
  activeNotebook,
  notebooks,
  isSyncing,
  isThinking,
  isCompounding,
  isSearching,
  viewMode,
  handleSyncToFolder,
  handleCompound,
  handleLatentDiscovery,
  onNewNotebook,
  onSelectNotebook
}: NotebookHeaderProps) {
  return (
    <>
      {/* Top Integrated Progress Bar (Zen Status) */}
      <div className="absolute top-0 left-0 right-0 h-1 z-[100] bg-muted/20">
         {(isSearching || isThinking || isCompounding) && (
           <motion.div 
             layoutId="zen-progress"
             className="absolute top-0 left-0 h-full bg-gradient-to-r from-primary via-indigo-500 to-primary shadow-[0_0_15px_rgba(var(--primary),0.8)]"
             animate={{ 
                x: ["0%", "100%", "0%"],
                width: ["10%", "30%", "10%"]
             }}
             transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
           />
         )}
      </div>

      <div className="flex px-10 py-6 items-center justify-between shrink-0 relative z-20 bg-background/40 backdrop-blur-md border-b border-border/10">
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-3 mr-4">
             <div className="w-9 h-9 rounded-xl bg-primary/20 flex items-center justify-center border border-primary/30">
                <BrainCircuit className="w-5 h-5 text-primary" />
             </div>
             <h2 className="text-sm font-black uppercase tracking-[0.2em] text-foreground font-fira">Research Notebook</h2>
          </div>
          <select 
            value={activeNotebook?.id || ""} 
            onChange={(e) => e.target.value === "new" ? onNewNotebook() : onSelectNotebook(e.target.value)}
            aria-label="Select research notebook"
            className="appearance-none bg-primary/5 hover:bg-primary/10 border border-primary/20 rounded-2xl h-12 px-6 text-[10px] font-black uppercase tracking-[0.2em] text-foreground/80 cursor-pointer focus:outline-none font-fira transition-all shadow-sm"
          >
            {notebooks.map(nb => (
              <option key={nb.id} value={nb.id} className="bg-background text-foreground text-xs uppercase">{nb.name}</option>
            ))}
            <option value="new">+ New Research Notebook</option>
          </select>
          <div className="flex items-center gap-3 px-5 h-12 rounded-2xl border border-dashed border-border/40 bg-muted/5">
            <Database className="w-3.5 h-3.5 text-primary/40" />
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-muted-foreground/50 font-fira">{activeNotebook?.findings?.length || 0} Grounding Nodes</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
           <Button
            variant="outline"
            size="sm"
            onClick={handleSyncToFolder}
            disabled={isSyncing || !activeNotebook}
            className="rounded-2xl h-12 px-6 border-indigo-500/20 text-indigo-500/70 text-[10px] font-black uppercase tracking-widest font-fira hover:bg-indigo-500/5 transition-all shadow-lg group mr-2"
          >
            {isSyncing ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-3" /> : <RefreshCcw className="w-3.5 h-3.5 mr-3 group-hover:rotate-180 transition-transform duration-500" />}
            Folder Sync
          </Button>

           {viewMode === 'GRAPH' && (
             <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
               <Button
                variant="outline"
                size="sm"
                onClick={handleLatentDiscovery}
                disabled={isThinking || !activeNotebook}
                className="rounded-2xl h-12 px-6 border-emerald-500/40 text-emerald-500 text-[10px] font-black uppercase tracking-widest font-fira hover:bg-emerald-500/5 transition-all shadow-xl group mr-2"
              >
                {isThinking ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-3" /> : <BrainCircuit className="w-3.5 h-3.5 mr-3 group-hover:scale-110 transition-transform" />}
                Graph-Mason
              </Button>
             </motion.div>
           )}

            <Button
            variant="outline"
            size="sm"
            onClick={handleCompound}
            disabled={isCompounding || !activeNotebook?.findings?.length}
            className="rounded-2xl h-12 px-8 border-primary/40 text-primary text-[10px] font-black uppercase tracking-widest font-fira hover:bg-primary/5 transition-all shadow-xl group"
          >
            {isCompounding ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-3" /> : <Sparkles className="w-3.5 h-3.5 mr-3 group-hover:scale-110 transition-transform" />}
            Synthesize Wiki
          </Button>
        </div>
      </div>
    </>
  )
}
