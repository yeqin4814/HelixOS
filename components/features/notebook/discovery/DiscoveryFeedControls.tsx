"use client"

import React from "react"
import { motion } from "framer-motion"
import { TrendingUp, PlusCircle } from "lucide-react"
import { Button } from "@/components/atomic/button"

interface DiscoveryFeedControlsProps {
  resultsCount: number
  selectedCount: number
  onBulkCollect: () => void
}

export function DiscoveryFeedControls({
  resultsCount,
  selectedCount,
  onBulkCollect
}: DiscoveryFeedControlsProps) {
  return (
    <div className="flex items-center justify-between px-2">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 px-4 py-2 bg-muted/60 border border-border/60 rounded-xl shadow-sm transition-all duration-300 backdrop-blur-sm">
          <TrendingUp className="w-3 h-3 text-primary/60" />
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/50 font-fira">
            {resultsCount} SCOUT FINDINGS
          </span>
        </div>
      </div>

      {selectedCount > 0 && (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <Button 
            size="sm" 
            onClick={onBulkCollect}
            className="h-9 px-6 rounded-xl bg-primary hover:bg-primary/90 text-white text-[10px] font-black uppercase tracking-widest shadow-premium active:scale-95 transition-all font-fira"
          >
            <PlusCircle className="w-3.5 h-3.5 mr-2" />
            Inject Selected ({selectedCount})
          </Button>
        </motion.div>
      )}
    </div>
  )
}
