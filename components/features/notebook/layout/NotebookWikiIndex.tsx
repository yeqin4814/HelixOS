"use client"

import { Library, Loader2, Zap } from "lucide-react"
import { ScrollArea } from "@/components/atomic/scroll-area"
import { Button } from "@/components/atomic/button"
import { Badge } from "@/components/atomic/badge"
import { ResearchNotebook, WikiSection } from "@/types/research"
import { cn } from "@/lib/utils"

interface NotebookWikiIndexProps {
  sections: WikiSection[]
  activeNotebook: ResearchNotebook | undefined
  activeSectionId: string | null
  scrollToSection: (id: string) => void
  onToggleGraphMode: () => void
}

export function NotebookWikiIndex({
  sections,
  activeNotebook,
  activeSectionId,
  scrollToSection,
  onToggleGraphMode
}: NotebookWikiIndexProps) {
  return (
    <aside className="w-80 border-l border-border/10 bg-background/60 backdrop-blur-3xl hidden xl:flex flex-col shrink-0 relative overflow-hidden">
      <div className="p-8 border-b border-border/10 flex items-center justify-between">
         <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
               <Library className="w-4.5 h-4.5 text-indigo-500" />
            </div>
            <h3 className="text-[10px] font-black uppercase tracking-[0.25em] text-foreground font-fira">Wiki Index</h3>
         </div>
         <Badge variant="outline" className="rounded-lg h-5 px-1.5 py-0 bg-primary/5 text-primary border-primary/10 text-[9px] font-black uppercase tracking-widest font-fira">
            {sections.length}
         </Badge>
      </div>

      <ScrollArea className="flex-1">
         <div className="p-6 space-y-3">
            {sections.length > 0 ? (
              sections.map((s, i) => (
                <button 
                  key={s.id}
                  onClick={() => scrollToSection(s.id)}
                  className={cn(
                    "w-full text-left p-4 rounded-2xl border transition-all duration-500 group flex items-start gap-4",
                    activeSectionId === s.id 
                      ? "bg-primary/5 border-primary/20 ring-1 ring-primary/20 shadow-premium" 
                      : "bg-muted/5 border-border/10 hover:border-border/40 hover:bg-muted/10"
                  )}
                >
                   <div className={cn(
                     "w-7 h-7 rounded-lg flex items-center justify-center border shrink-0 transition-all duration-500",
                     activeSectionId === s.id 
                        ? "bg-primary border-primary text-white scale-110 shadow-lg" 
                        : "bg-background border-border/20 text-muted-foreground/40 group-hover:text-foreground"
                   )}>
                      <span className="text-[9px] font-black font-fira">{i + 1}</span>
                   </div>
                   <div className="flex-1 min-w-0">
                      <p className={cn(
                        "text-[10px] font-black truncate uppercase tracking-widest font-fira transition-colors",
                        activeSectionId === s.id ? "text-primary" : "text-muted-foreground/60 group-hover:text-foreground"
                      )}>
                        {s.title}
                      </p>
                      <p className="text-[9px] text-muted-foreground/30 font-bold truncate mt-1">
                        {s.content.substring(0, 40)}...
                      </p>
                   </div>
                </button>
              ))
            ) : (
              <div className="py-20 text-center space-y-4 grayscale opacity-40">
                 <Library className="w-10 h-10 text-muted-foreground/20 mx-auto" />
                 {activeNotebook?.findings && activeNotebook.findings.length > 1 ? (
                       <Button 
                         onClick={onToggleGraphMode}
                         className="bg-primary/10 border-primary/20 text-primary rounded-xl px-4 h-10 font-fira text-[10px] font-black uppercase tracking-widest hover:bg-primary hover:text-white transition-all shadow-lg shadow-primary/5"
                       >
                         <Zap className="w-3.5 h-3.5 mr-2" />
                         Synthesize Related Ideas
                       </Button>
                    ) : (
                       <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-muted/20 border border-border/10">
                          <Loader2 className="w-3 h-3 text-muted-foreground/30 animate-spin" />
                          <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/40 font-fira">Need 2+ Findings to Synthesize</span>
                       </div>
                    )}
              </div>
            )}
         </div>
      </ScrollArea>
      
      <div className="p-8 border-t border-border/10 space-y-4">
          <div className="flex items-center justify-between">
              <span className="text-[9px] font-bold text-muted-foreground/60 uppercase font-fira">Synthesis</span>
              <span className="text-[10px] font-black font-fira">{sections.length} Sections</span>
          </div>
          <div className="w-full bg-muted/20 h-1 rounded-full overflow-hidden">
              <div
                className="bg-indigo-500 h-full shadow-[0_0_8px_rgba(99,102,241,0.5)]"
                style={{ width: sections.length > 0 ? "100%" : "0%" }}
              />
          </div>
      </div>
    </aside>
  )
}
