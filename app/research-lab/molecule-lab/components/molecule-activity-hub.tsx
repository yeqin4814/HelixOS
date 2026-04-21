"use client"

import { motion, AnimatePresence } from "framer-motion"
import { Clock, Loader2 } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/atomic/card"
import { ScrollArea } from "@/components/atomic/scroll-area"
import { cn } from "@/lib/utils"

export type ActivityStatus = 'loading' | 'success' | 'error' | 'info'

export interface MoleculeActivity {
  id: string
  title: string
  description?: string
  status: ActivityStatus
  timestamp: number
}

interface MoleculeActivityHubProps {
  activities: MoleculeActivity[]
  className?: string
}

export function MoleculeActivityHub({ activities, className }: MoleculeActivityHubProps) {
  return (
    <Card className={cn("border-zinc-800 bg-zinc-950/50 backdrop-blur-sm h-full flex flex-col", className)}>
      <CardHeader className="pb-3 border-b border-zinc-900 bg-zinc-900/10">
        <CardTitle className="text-sm font-semibold tracking-tight text-emerald-400 flex items-center gap-2">
          <Clock className="w-4 h-4" />
          Simulation Activity
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0 flex-1 overflow-hidden">
        <ScrollArea className="h-[400px]">
          <div className="p-4 space-y-4">
            <AnimatePresence initial={false} mode="popLayout">
              {activities.length === 0 ? (
                <p className="text-xs text-zinc-600 text-center py-12 italic">
                  No activity recorded yet.<br/>Start a simulation to see the feed.
                </p>
              ) : (
                [...activities].reverse().map((activity) => (
                  <motion.div
                    key={activity.id}
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, transition: { duration: 0.2 } }}
                    layout
                    className="relative pl-6 border-l border-zinc-900/50 pb-2 last:pb-0"
                  >
                    <div className={cn(
                      "absolute -left-1.5 top-0 w-3 h-3 rounded-full flex items-center justify-center bg-zinc-950 border border-zinc-800 ring-4 ring-zinc-950",
                      {
                        "text-blue-500 border-blue-900/50": activity.status === 'info',
                        "text-success border-emerald-900/50": activity.status === 'success',
                        "text-destructive border-rose-900/50": activity.status === 'error',
                        "text-warning border-amber-900/50": activity.status === 'loading',
                      }
                    )}>
                      {activity.status === 'loading' ? (
                        <Loader2 className="w-2.5 h-2.5 animate-spin" />
                      ) : (
                        <div className="w-1.5 h-1.5 rounded-full bg-current shadow-[0_0_8px_currentColor]" />
                      )}
                    </div>
                    <div className="flex flex-col gap-1">
                      <div className="flex justify-between items-start gap-4">
                        <span className="text-[13px] font-medium text-zinc-100 leading-tight">{activity.title}</span>
                        <span className="text-[10px] font-mono text-zinc-600 bg-zinc-900/50 px-1.5 py-0.5 rounded tabular-nums">
                          {new Date(activity.timestamp).toLocaleTimeString([], { 
                            hour: '2-digit', 
                            minute: '2-digit', 
                            second: '2-digit',
                            hour12: false 
                          })}
                        </span>
                      </div>
                      {activity.description && (
                        <p className="text-[12px] text-zinc-500 leading-normal max-w-[280px]">
                          {activity.description}
                        </p>
                      )}
                    </div>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
