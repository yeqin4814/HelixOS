"use client"

import React from "react"
import { motion } from "framer-motion"
import { Search } from "lucide-react"

export function DiscoveryEmptyState() {
  return (
    <div className="h-[400px] flex flex-col items-center justify-center relative overflow-hidden group/empty">
      {/* Background Ambient Accents */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/5 blur-[100px] rounded-full opacity-50 pointer-events-none group-hover/empty:scale-110 transition-transform duration-1000" />
      
      {/* Floating Geometric Nodes */}
      <motion.div 
        animate={{ y: [0, -15, 0], rotate: [0, 5, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-20 left-1/4 w-12 h-12 border border-primary/10 rounded-2xl rotate-12 backdrop-blur-sm pointer-events-none" 
      />
      <motion.div 
        animate={{ y: [0, 20, 0], rotate: [0, -8, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        className="absolute bottom-20 right-1/4 w-16 h-16 border border-secondary/10 rounded-[2rem] -rotate-12 backdrop-blur-sm pointer-events-none" 
      />

      <div className="relative z-10 flex flex-col items-center">
        <div className="w-20 h-20 bg-muted/40 rounded-[2.5rem] flex items-center justify-center border border-border/40 shadow-inner mb-6 group-hover/empty:scale-105 transition-transform duration-500">
          <Search className="w-8 h-8 text-primary/30 group-hover/empty:text-primary/60 transition-colors duration-500" />
        </div>
        <div className="text-center space-y-2">
          <h3 className="font-black uppercase tracking-[0.2em] text-foreground/80 text-xs">Waiting for Scout Mission</h3>
          <p className="text-[10px] font-bold text-muted-foreground/40 uppercase tracking-widest max-w-[240px] leading-relaxed">
            Initiate a high-fidelity search to populate your research notebook with global evidence.
          </p>
        </div>
      </div>
    </div>
  )
}
