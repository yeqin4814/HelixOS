"use client"

import React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { KnowledgeGraph } from "./KnowledgeGraph"
import { cn } from "@/lib/utils"
import { FindingCard as FindingCardType, ResearchNotebook } from "@/types/research"
import { DiscoveryEmptyState } from "./discovery/DiscoveryEmptyState"
import { DiscoveryLoadingState } from "./discovery/DiscoveryLoadingState"
import { DiscoveryFeedControls } from "./discovery/DiscoveryFeedControls"
import { FindingCard } from "./discovery/FindingCard"

interface DiscoveryGridProps {
  results: FindingCardType[]
  selectedIds: string[]
  onToggleSelection: (id: string) => void
  onBulkCollect: () => void
  isSearching: boolean
  onFeedback: (id: string, isPositive: boolean) => void
  onCollect: (finding: FindingCardType, notebookId?: string) => Promise<void>
  notebooks: ResearchNotebook[]
  onNewNotebook: () => void
  onFindingSelect: (finding: FindingCardType) => void
  onCrystallize?: () => void
  forcedView?: 'grid' | 'graph'
  compactView?: boolean
}

export function DiscoveryGrid({ 
  results, 
  selectedIds,
  onToggleSelection,
  onBulkCollect,
  isSearching, 
  onCollect,
  notebooks,
  onNewNotebook,
  onFindingSelect,
  onCrystallize,
  forcedView = 'grid',
  compactView = false
}: DiscoveryGridProps) {
  const showGraph = forcedView === 'graph'

  if (isSearching && results.length === 0) {
    return <DiscoveryLoadingState />
  }

  if (results.length === 0) {
    return <DiscoveryEmptyState />
  }

  return (
    <div className="space-y-6">
      <DiscoveryFeedControls 
        resultsCount={results.length}
        selectedCount={selectedIds.length}
        onBulkCollect={onBulkCollect}
        onCrystallize={onCrystallize}
      />

      <AnimatePresence mode="wait">
        {showGraph ? (
            <motion.div 
                key="graph"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="h-[500px] w-full bg-card/50 border border-border rounded-[3rem] overflow-hidden shadow-premium backdrop-blur-sm"
            >
                <KnowledgeGraph data={results} />
            </motion.div>
        ) : (
            <motion.div 
                key="grid"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className={cn(
                    "grid gap-3 pb-20",
                    compactView 
                      ? "grid-cols-1" 
                      : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3"
                )}
            >
              {results.map((finding, idx) => (
                <FindingCard 
                  key={finding.id}
                  finding={finding}
                  idx={idx}
                  selectedIds={selectedIds}
                  onToggleSelection={onToggleSelection}
                  onCollect={onCollect}
                  notebooks={notebooks}
                  onNewNotebook={onNewNotebook}
                  onFindingSelect={onFindingSelect}
                  compactView={compactView}
                />
              ))}
            </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
