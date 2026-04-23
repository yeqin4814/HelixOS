"use client"

import React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  Check, 
  Plus, 
  MoreVertical, 
  FolderPlus 
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/atomic/button"
import { Card, CardContent } from "@/components/atomic/card"
import { Separator } from "@/components/atomic/separator"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/atomic/dropdown-menu"
import { FindingCard as FindingCardType, ResearchNotebook } from "@/types/research"
import { EvidenceMetadata } from "../EvidenceMetadata"
import { RelevanceBar } from "./RelevanceBar"

interface FindingCardProps {
  finding: FindingCardType
  selectedIds: string[]
  onToggleSelection: (id: string) => void
  onCollect: (finding: FindingCardType, notebookId?: string) => Promise<void>
  notebooks: ResearchNotebook[]
  onNewNotebook: () => void
  onFindingSelect: (finding: FindingCardType) => void
  compactView?: boolean
  idx: number
}

export function FindingCard({
  finding,
  selectedIds,
  onToggleSelection,
  onCollect,
  notebooks,
  onNewNotebook,
  onFindingSelect,
  compactView = false,
  idx
}: FindingCardProps) {
  const isSelected = selectedIds.includes(finding.id)

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ delay: idx * 0.05 }}
      className="cursor-pointer"
    >
      <Card 
        onClick={() => onFindingSelect(finding)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault()
            onFindingSelect(finding)
          }
        }}
        role="button"
        tabIndex={0}
        aria-label={`Open finding details for ${finding.title}`}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          e.currentTarget.style.setProperty("--mouse-x", `${x}px`);
          e.currentTarget.style.setProperty("--mouse-y", `${y}px`);
        }}
        className={cn(
        "group relative overflow-hidden bg-card border-border hover:border-primary/40 transition-all duration-500 hover:shadow-premium-lg z-0",
        finding.relevance > 0.95 && "ring-1 ring-primary/20 bg-background/50",
        isSelected && "ring-2 ring-primary border-primary/50 bg-primary/5",
        compactView && "border-none shadow-none bg-transparent hover:bg-muted/30"
      )}>
        {/* Interactive Glass Sheen */}
        <div 
          className="pointer-events-none absolute -inset-px opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"
          style={{
            background: `radial-gradient(400px circle at var(--mouse-x) var(--mouse-y), rgba(59, 130, 246, 0.06), transparent 80%)`,
          }}
        />

        <AnimatePresence>
            {isSelected && (
                <motion.div 
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="absolute top-4 right-4 z-20 w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center shadow-lg"
                >
                    <Check className="w-3.5 h-3.5" />
                </motion.div>
            )}
        </AnimatePresence>

        {finding.relevance > 0.95 && !compactView && (
          <div className="absolute top-0 right-0 w-48 h-48 bg-primary/10 blur-[60px] rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none opacity-40" />
        )}
        
        <CardContent className={cn("p-5", compactView && "p-3")}>
          <div className="flex justify-between items-start mb-4">
            <EvidenceMetadata finding={finding} variant="compact" />
            <div className="flex gap-2">
              <Button 
                onClick={(e) => {
                  e.stopPropagation();
                  onCollect(finding);
                }}
                aria-label={`Add ${finding.title} to notebook`}
                variant="ghost" 
                size="icon" 
                className="w-8 h-8 rounded-full border border-border/40 hover:bg-primary/5 hover:text-primary transition-colors active:scale-90"
              >
                 <Plus className="w-4 h-4" />
              </Button>
              {!compactView && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`More actions for ${finding.title}`}
                      className="w-8 h-8 rounded-full border border-border/40 hover:bg-primary/5 hover:text-primary transition-colors active:scale-90"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="bg-card/90 backdrop-blur-md rounded-2xl p-1.5 border-border/50">
                      <DropdownMenuItem 
                          className="rounded-xl px-4 py-2.5 text-[10px] font-black uppercase tracking-widest text-muted-foreground/50 font-fira"
                          onClick={(e) => {
                               e.stopPropagation();
                               onToggleSelection(finding.id);
                          }}
                      >
                          {isSelected ? 'Deselect Insight' : 'Select for Synthesis'}
                      </DropdownMenuItem>
                      <Separator className="bg-border/20 my-1.5" />
                      {notebooks.length > 0 ? (
                          notebooks.map(n => (
                              <DropdownMenuItem 
                                  key={n.id} 
                                  className="rounded-xl px-4 py-2.5 text-[10px] font-black uppercase tracking-widest hover:text-primary transition-all ml-1 font-fira"
                                  onClick={(e) => {
                                      e.stopPropagation();
                                      onCollect(finding, n.id);
                                  }}
                              >
                                  <FolderPlus className="w-3 h-3 mr-2 opacity-40 text-primary" /> Add to {n.name}
                              </DropdownMenuItem>
                          ))
                      ) : (
                          <DropdownMenuItem 
                              className="rounded-xl px-4 py-2.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/40 font-fira"
                              disabled
                          >
                              No notebooks found
                          </DropdownMenuItem>
                      )}
                      <Separator className="bg-border/10 my-1.5" />
                      <DropdownMenuItem 
                          className="rounded-xl px-4 py-2.5 text-[10px] font-black uppercase tracking-widest text-primary hover:bg-primary/5 transition-all font-fira"
                          onClick={(e) => {
                              e.stopPropagation();
                              onNewNotebook();
                          }}
                      >
                          <Plus className="w-3 h-3 mr-2" /> Create New Notebook
                      </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </div>

          <h4 className={cn("text-sm font-bold text-foreground line-clamp-2 leading-tight mb-3 font-fira tracking-tight", compactView && "text-xs mb-2")}>
            {finding.title}
          </h4>
          
          <p className={cn("text-[11px] font-medium text-muted-foreground/60 line-clamp-3 leading-relaxed mb-4", compactView && "text-[10px] line-clamp-2 mb-2")}>
            {finding.findings}
          </p>

          {!compactView && (
            <div className="flex flex-wrap gap-1.5 mb-4">
              {finding.entities.slice(0, 3).map((entity, entityIdx) => (
                <span key={`${entity}-${entityIdx}`} className="text-[8px] font-black uppercase px-2 py-0.5 rounded-md bg-muted border border-border text-muted-foreground/50 font-fira tracking-wider">
                  {entity}
                </span>
              ))}
            </div>
          )}

          <RelevanceBar finding={finding} />
        </CardContent>
      </Card>
    </motion.div>
  )
}
