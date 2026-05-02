"use client"

import type { ResearchNotebook, WikiSection } from "@helix/core-domain"
import { AnimatePresence, motion } from "framer-motion"
import { Activity, BrainCircuit, Compass, Globe, Loader2, Network, Plus } from "lucide-react"

import { Button } from "@/components/atomic/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/atomic/tooltip"

import { ReferencePanel } from "./ReferencePanel"
import { WikiSectionCard } from "./WikiSectionCard"

interface WikiSurfaceProps {
  notebook: ResearchNotebook | undefined
  onAddSection: () => void
  onEditSection: (section: WikiSection) => void
  onDeleteSection: (id: string) => void
  onAgentAction: (agentId: string) => void
  isThinking?: boolean
}

export function WikiSurface({
  notebook,
  onAddSection,
  onEditSection,
  onDeleteSection,
  onAgentAction,
  isThinking,
}: WikiSurfaceProps) {
  const sections = notebook?.wikiSections || []
  const findings = notebook?.findings || []

  return (
    <TooltipProvider>
      <div className="relative flex flex-col gap-10 pb-40">
        <div className="sticky top-0 z-20 -mx-8 flex items-center justify-between border-b border-border/60 bg-slate-50 px-8 py-6 dark:bg-slate-900">
          <div className="flex items-center gap-6">
            <h2 className="font-fira text-xl font-black tracking-tight text-foreground">Synthesis Workspace</h2>
            <div className="flex h-6 items-center gap-2 border-l border-border pl-6">
              {[
                { id: "Pathway_Architect", icon: Network, label: "Pathway Architect", color: "text-indigo-500" },
                { id: "Trial_Forecaster", icon: Activity, label: "Trial Forecaster", color: "text-success" },
                { id: "Trend_Scouter", icon: Globe, label: "Trend Scouter", color: "text-warning" },
                { id: "Gap_Explorer", icon: Compass, label: "Gap Explorer", color: "text-rose-500" },
              ].map((agent) => (
                <Tooltip key={agent.id}>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onAgentAction(agent.id)}
                      disabled={isThinking}
                      className={`h-9 w-9 rounded-lg transition-all active:scale-95 hover:bg-muted/50 ${agent.color}`}
                    >
                      <agent.icon className="w-4.5 h-4.5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent className="border border-border/10 bg-popover font-fira text-[9px] font-black uppercase tracking-widest">
                    {agent.label}
                  </TooltipContent>
                </Tooltip>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              onClick={onAddSection}
              variant="outline"
              className="h-10 rounded-lg border-primary/20 px-6 text-[11px] font-black uppercase tracking-widest text-primary transition-all hover:bg-primary/5"
            >
              <Plus className="mr-2 w-3.5 h-3.5" />
              New Section
            </Button>
          </div>
        </div>

        <div className="mx-auto w-full max-w-4xl space-y-12 px-2">
          {sections.length > 0 ? (
            <AnimatePresence mode="popLayout">
              {sections.map((section, idx) => (
                <motion.div
                  key={section.id || idx}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: idx * 0.05, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                >
                  <WikiSectionCard
                    section={section}
                    findings={findings}
                    onEdit={onEditSection}
                    onDelete={onDeleteSection}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          ) : (
            <div className="flex flex-col items-center justify-center space-y-8 py-24 text-center">
              <div className="group relative">
                <div className="absolute inset-0 animate-pulse rounded-full bg-primary/20 blur-[60px] transition-all group-hover:bg-primary/30" />
                <div className="relative flex h-24 w-24 items-center justify-center rounded-lg border border-border/60 bg-card shadow-xl">
                  <BrainCircuit className="w-10 h-10 text-primary/40 transition-transform duration-500 group-hover:scale-110" />
                </div>
              </div>
              <div className="max-w-sm space-y-3">
                <h3 className="font-fira text-2xl font-black tracking-tight text-foreground/90">Initialize Living Wiki</h3>
                <p className="text-sm font-medium leading-relaxed text-muted-foreground/50">
                  Your research findings are ready for synthesis. Trigger a specialized module or create your first section to begin building your knowledge base.
                </p>
              </div>

              {isThinking ? (
                <div className="flex items-center gap-3 rounded-lg border border-primary/10 bg-primary/5 px-6 py-3">
                  <Loader2 className="w-4 h-4 animate-spin text-primary" />
                  <span className="font-fira text-[10px] font-black uppercase tracking-widest text-primary">
                    Agent Fleet Mobilizing...
                  </span>
                </div>
              ) : null}
            </div>
          )}
        </div>

        <ReferencePanel />
      </div>
    </TooltipProvider>
  )
}
