"use client"

import { ResearchNotebook, WikiSection } from "@/types/research"
import { WikiSectionCard } from "./WikiSectionCard"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, BrainCircuit, Wand2, Network, Activity, Globe, Compass, Loader2 } from "lucide-react"
import { Button } from "@/components/atomic/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/atomic/tooltip"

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
  isThinking 
}: WikiSurfaceProps) {
  const sections = notebook?.wikiSections || []

  return (
    <TooltipProvider>
      <div className="flex flex-col gap-10 pb-40">
        {/* Floating Intelligence Palette — fixed top relative to container */}
        <div className="sticky top-0 z-20 py-8 border-b border-border/20 bg-background/80 backdrop-blur-2xl -mx-8 px-8 flex items-center justify-between transition-all duration-300">
          <div className="flex items-center gap-8">
            <h2 className="text-2xl font-black tracking-tighter font-fira text-foreground/90">Synthesis Workspace</h2>
            <div className="flex items-center gap-4 border-l border-border/20 pl-8 h-8">
              {/* Specialized Modules */}
              {[
                { id: 'Pathway_Architect', icon: Network, label: 'Pathway Architect', color: 'text-indigo-500' },
                { id: 'Trial_Forecaster', icon: Activity, label: 'Trial Forecaster', color: 'text-success' },
                { id: 'Trend_Scouter', icon: Globe, label: 'Trend Scouter', color: 'text-warning' },
                { id: 'Gap_Explorer', icon: Compass, label: 'Gap Explorer', color: 'text-rose-500' }
              ].map(agent => (
                <Tooltip key={agent.id}>
                  <TooltipTrigger asChild>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => onAgentAction(agent.id)}
                      disabled={isThinking}
                      className={`h-9 w-9 rounded-xl hover:bg-muted/50 ${agent.color} transition-all active:scale-95`}
                    >
                      <agent.icon className="w-4.5 h-4.5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent className="bg-popover border border-border/10 font-fira font-black uppercase tracking-widest text-[9px]">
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
                className="h-10 px-6 rounded-xl border-primary/20 text-primary font-black uppercase tracking-widest text-[11px] hover:bg-primary/5 transition-all"
              >
                <Plus className="w-3.5 h-3.5 mr-2" />
                New Section
              </Button>
          </div>
        </div>

        {/* Wiki Grid / List */}
        <div className="max-w-4xl mx-auto w-full space-y-12 px-2">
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
                    onEdit={onEditSection}
                    onDelete={onDeleteSection}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          ) : (
            <div className="py-32 flex flex-col items-center justify-center text-center space-y-10">
              <div className="relative group">
                <div className="absolute inset-0 bg-primary/10 blur-[80px] rounded-full animate-pulse group-hover:bg-primary/20 transition-all duration-1000" />
                <div className="relative w-28 h-28 bg-card/50 backdrop-blur-xl border border-border/40 rounded-[2.5rem] flex items-center justify-center shadow-premium group-hover:shadow-premium-xl transition-all duration-500">
                  <BrainCircuit className="w-12 h-12 text-primary/30 group-hover:text-primary/60 group-hover:scale-110 transition-all duration-700" />
                </div>
              </div>
              <div className="space-y-4 max-w-sm">
                <h3 className="text-3xl font-black tracking-tighter text-foreground/90 font-fira">Initialize Living Wiki</h3>
                <p className="text-sm text-foreground/40 leading-relaxed font-medium">
                  Your research findings are ready for synthesis. Trigger a specialized module or create your first section to begin building your knowledge base.
                </p>
              </div>
              
              {isThinking && (
                <div className="flex items-center gap-4 px-8 py-4 rounded-2xl bg-primary/5 border border-primary/10 shadow-premium">
                  <Loader2 className="w-5 h-5 text-primary animate-spin" />
                  <span className="text-[11px] font-black uppercase tracking-[0.2em] text-primary font-fira">Agent Fleet Mobilizing...</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </TooltipProvider>
  )
}
