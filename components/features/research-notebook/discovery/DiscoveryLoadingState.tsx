"use client"

import React from "react"
import { motion } from "framer-motion"

export function DiscoveryLoadingState() {
  return (
    <div className="h-80 flex flex-col items-center justify-center space-y-4">
      <div className="relative">
        <div className="absolute inset-0 bg-primary rounded-full blur-2xl opacity-10 animate-pulse" />
        <LoaderPulse />
      </div>
      <div className="text-center space-y-1">
        <p className="font-black uppercase tracking-widest text-primary text-sm">Scouting Global Literature</p>
        <p className="text-xs text-muted-foreground/60">Connecting Knowledge Graphs and Clinical Registries...</p>
      </div>
    </div>
  )
}

function LoaderPulse() {
  return (
    <div className="flex items-center gap-1.5 h-8">
      {[0, 1, 2, 3].map((i) => (
        <motion.div
          key={i}
          animate={{
            scaleY: [1, 2, 1],
            opacity: [0.3, 0.8, 0.3],
          }}
          transition={{
            duration: 0.8,
            repeat: Infinity,
            delay: i * 0.1,
          }}
          className="w-1 h-3 bg-primary rounded-full shadow-[0_0_10px_rgba(4,96,169,0.3)]"
        />
      ))}
    </div>
  )
}
