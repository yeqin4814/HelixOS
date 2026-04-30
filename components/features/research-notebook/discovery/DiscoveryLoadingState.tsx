"use client"

import React from "react"
import { motion } from "framer-motion"
import { Skeleton } from "@/components/atomic/skeleton"
import { Card, CardContent } from "@/components/atomic/card"

export function DiscoveryLoadingState() {
  return (
    <div className="space-y-8">
      {/* Top scouting status indicator */}
      <div className="flex flex-col items-center justify-center space-y-4 py-8">
        <div className="relative">
          <div className="absolute inset-0 bg-primary/20 rounded-full blur-3xl animate-pulse" />
          <LoaderPulse />
        </div>
        <div className="text-center space-y-1.5">
          <p className="font-black uppercase tracking-[0.2em] text-primary text-xs font-fira">
            Searching Global Literature
          </p>
          <p className="text-[10px] font-bold text-muted-foreground/30 uppercase tracking-widest font-fira">
            Connecting Knowledge Graphs and Clinical Registries...
          </p>
        </div>
      </div>

      {/* Skeleton Grid */}
      <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 pb-20">
        {[...Array(6)].map((_, i) => (
          <FindingCardSkeleton key={i} index={i} />
        ))}
      </div>
    </div>
  )
}

function FindingCardSkeleton({ index }: { index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.5 }}
    >
      <Card className="bg-card/40 border-border/40 overflow-hidden shadow-premium">
        <CardContent className="p-4 space-y-5">
          {/* Header */}
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-3">
              <Skeleton className="w-8 h-8 rounded-xl bg-muted/20" />
              <div className="space-y-1.5">
                <Skeleton className="w-20 h-2 rounded bg-muted/20" />
                <Skeleton className="w-12 h-1.5 rounded bg-muted/20" />
              </div>
            </div>
            <div className="flex gap-2">
              <Skeleton className="w-8 h-8 rounded-full bg-muted/20" />
              <Skeleton className="w-8 h-8 rounded-full bg-muted/20" />
            </div>
          </div>

          {/* Title */}
          <div className="space-y-2">
            <Skeleton className="w-full h-4 rounded bg-muted/30" />
            <Skeleton className="w-4/5 h-4 rounded bg-muted/30" />
          </div>

          {/* Body */}
          <div className="space-y-2">
            <Skeleton className="w-full h-2 rounded bg-muted/10" />
            <Skeleton className="w-full h-2 rounded bg-muted/10" />
            <Skeleton className="w-3/4 h-2 rounded bg-muted/10" />
          </div>

          {/* Tags */}
          <div className="flex gap-2 mt-4">
            <Skeleton className="w-12 h-4 rounded bg-muted/10" />
            <Skeleton className="w-16 h-4 rounded bg-muted/10" />
            <Skeleton className="w-14 h-4 rounded bg-muted/10" />
          </div>

          {/* Relevance Bar */}
          <div className="pt-2">
            <Skeleton className="w-full h-1 rounded-full bg-muted/5" />
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

function LoaderPulse() {
  return (
    <div className="flex items-center gap-2 h-10">
      {[0, 1, 2, 3, 4].map((i) => (
        <motion.div
          key={i}
          animate={{
            scaleY: [1, 2.5, 1],
            opacity: [0.2, 0.8, 0.2],
            backgroundColor: i % 2 === 0 ? "rgba(59, 130, 246, 0.8)" : "rgba(16, 185, 129, 0.8)"
          }}
          transition={{
            duration: 1,
            repeat: Infinity,
            delay: i * 0.15,
            ease: "easeInOut"
          }}
          className="w-1.5 h-4 rounded-full shadow-premium"
        />
      ))}
    </div>
  )
}
