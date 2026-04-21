"use client"

import { motion } from "framer-motion"
import {
  FolderOpen,
  Plus,
  FileText,
  ArrowRight,
  Search,
  Trash2,
  MoreVertical,
} from "lucide-react"
import { Button } from "@/components/atomic/button"
import { Badge } from "@/components/atomic/badge"
import { ScrollArea } from "@/components/atomic/scroll-area"
import { cn } from "@/lib/utils"
import { ResearchNotebook } from "@/types/research"

interface NotebooksTabProps {
  notebooks: ResearchNotebook[]
  activeNotebookId: string | null
  setActiveNotebookId: (id: string) => void
  onCreateNotebook: (name: string, desc: string) => Promise<void>
  onNavigateToDiscover: () => void
  isNewNotebookDialogOpen: boolean
  setIsNewNotebookDialogOpen: (open: boolean) => void
}

export function NotebooksTab({
  notebooks,
  activeNotebookId,
  setActiveNotebookId,
  onCreateNotebook,
  onNavigateToDiscover,
  isNewNotebookDialogOpen,
  setIsNewNotebookDialogOpen,
}: NotebooksTabProps) {
  const handleSelectAndAdvance = (id: string) => {
    setActiveNotebookId(id)
    onNavigateToDiscover()
  }

  return (
    <ScrollArea className="h-full">
      <div className="max-w-5xl mx-auto px-8 py-12 space-y-10">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <h2 className="text-3xl font-black tracking-tight">
              Research Notebooks
            </h2>
            <p className="text-sm text-muted-foreground/70 max-w-xl">
              Each notebook is a secure environment for evidence synthesis. Select one to begin scouting topics and integrating sources.
            </p>
          </div>
          <Button
            onClick={() => setIsNewNotebookDialogOpen(true)}
            className="rounded-2xl px-8 h-12 bg-primary text-white font-black uppercase tracking-widest text-[11px] shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4 mr-2" /> New Notebook
          </Button>
        </div>

        {/* Notebooks Grid */}
        {notebooks.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {notebooks.map((nb, idx) => (
              <motion.div
                key={nb.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <button
                  onClick={() => handleSelectAndAdvance(nb.id)}
                  className={cn(
                    "w-full text-left group relative overflow-hidden rounded-3xl border p-8 transition-all duration-300 hover:shadow-premium active:scale-[0.98]",
                    activeNotebookId === nb.id
                      ? "border-primary/40 bg-primary/5 shadow-premium"
                      : "border-border/60 bg-card hover:border-primary/20 hover:bg-muted/5"
                  )}
                >
                  {/* Glow on active */}
                  {activeNotebookId === nb.id && (
                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 blur-3xl rounded-full pointer-events-none" />
                  )}

                  <div className="relative space-y-4">
                    {/* Icon + Badge */}
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20 group-hover:bg-primary/20 transition-colors">
                        <FolderOpen className="w-5 h-5 text-primary" />
                      </div>
                      <Badge
                        variant="outline"
                        className="text-[10px] font-black uppercase tracking-widest border-border/50 text-muted-foreground/60"
                      >
                        {nb.findings?.length || 0} Evidence
                      </Badge>
                    </div>

                    {/* Title */}
                    <h3 className="text-lg font-black tracking-tight group-hover:text-primary transition-colors">
                      {nb.name}
                    </h3>

                    {/* Description */}
                    <p className="text-xs text-muted-foreground/60 line-clamp-2 leading-relaxed">
                      {nb.description || "No description provided"}
                    </p>

                    {/* Footer */}
                    <div className="pt-4 border-t border-border/40 flex items-center justify-between">
                      <span className="text-[10px] font-bold text-muted-foreground/40 uppercase tracking-widest">
                        {activeNotebookId === nb.id ? "Active" : "Click to activate"}
                      </span>
                      <ArrowRight className="w-4 h-4 text-primary/30 group-hover:text-primary group-hover:translate-x-1 transition-all" />
                    </div>
                  </div>
                </button>
              </motion.div>
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="flex flex-col items-center justify-center py-32 border-2 border-dashed border-border/50 rounded-[3rem] bg-muted/5 space-y-8">
            <div className="relative">
              <div className="absolute inset-0 bg-primary/20 blur-[60px] rounded-full animate-pulse" />
              <div className="relative p-10 bg-background rounded-[2.5rem] border border-border shadow-xl">
                <FolderOpen className="w-12 h-12 text-muted-foreground/20" />
              </div>
            </div>
            <div className="space-y-3 text-center max-w-md">
              <h3 className="text-2xl font-black tracking-tight">
                No Notebooks Found
              </h3>
              <p className="text-sm text-muted-foreground/60 leading-relaxed">
                Create your first research notebook to start scouting topics and synthesizing intelligence.
              </p>
            </div>
            <Button
              onClick={() => setIsNewNotebookDialogOpen(true)}
              className="rounded-2xl px-10 h-14 bg-primary text-white font-black uppercase tracking-widest text-[11px] shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
            >
              <Plus className="w-4 h-4 mr-2" /> Create First Notebook
            </Button>
          </div>
        )}
      </div>
    </ScrollArea>
  )
}
