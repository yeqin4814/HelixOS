import { motion, AnimatePresence } from "framer-motion"
import { Clock, Loader2, Sparkles, AlertCircle, Info, CheckCircle2, X } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/atomic/card"
import { ScrollArea } from "@/components/atomic/scroll-area"
import { cn } from "@/lib/utils"
import { useActivityStore, ActivityType } from "@/lib/stores/activity-store"
import { Button } from "@/components/atomic/button"

const statusIcons = {
  info: <Info className="h-3.5 w-3.5" />,
  success: <CheckCircle2 className="h-3.5 w-3.5" />,
  error: <AlertCircle className="h-3.5 w-3.5" />,
  warning: <AlertCircle className="h-3.5 w-3.5" />,
  agent: <Sparkles className="h-3.5 w-3.5" />
}

export function SystemActivityHub({ className }: { className?: string }) {
  const { activities, clearActivities } = useActivityStore()

  return (
    <Card className={cn("border-border bg-card/95 backdrop-blur-xl h-full flex flex-col shadow-2xl", className)}>
      <CardHeader className="p-4 border-b border-border bg-muted/30">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xs font-black uppercase tracking-[0.2em] text-foreground flex items-center gap-2">
            <Clock className="w-4 h-4 text-primary" />
            System Activity
          </CardTitle>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={clearActivities}
            className="h-7 px-2 text-[9px] font-black uppercase tracking-widest hover:text-destructive"
          >
            Clear Log
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-0 flex-1 overflow-hidden">
        <ScrollArea className="h-full">
          <div className="p-4 space-y-4">
            <AnimatePresence initial={false} mode="popLayout">
              {activities.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center space-y-2 opacity-40">
                  <Sparkles className="h-10 w-10 text-muted-foreground/30 animate-pulse-slow" />
                  <p className="text-[10px] font-bold uppercase tracking-widest">
                    No active operations detected.
                  </p>
                </div>
              ) : (
                activities.map((activity) => (
                  <motion.div
                    key={activity.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="relative pl-6 border-l border-border/50 pb-4 last:pb-0"
                  >
                    <div className={cn(
                      "absolute -left-2 top-0 w-4 h-4 rounded-full flex items-center justify-center bg-background border shadow-sm",
                      {
                        "text-blue-500 border-blue-200": activity.type === 'info',
                        "text-success border-emerald-200": activity.type === 'success',
                        "text-rose-500 border-rose-200": activity.type === 'error',
                        "text-warning border-amber-200": activity.type === 'warning',
                        "text-indigo-500 border-indigo-200": activity.type === 'agent',
                      }
                    )}>
                      {statusIcons[activity.type]}
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <div className="flex justify-between items-start gap-4">
                        <span className="text-xs font-black text-foreground uppercase tracking-tight leading-none pt-1">
                          {activity.title}
                        </span>
                        <span className="text-[9px] font-black text-muted-foreground/40 bg-muted px-1.5 py-0.5 rounded-lg tabular-nums border border-border/50">
                          {new Date(activity.timestamp).toLocaleTimeString([], { 
                            hour: '2-digit', 
                            minute: '2-digit', 
                            second: '2-digit',
                            hour12: false 
                          })}
                        </span>
                      </div>
                      {activity.description && (
                        <p className="text-[11px] text-muted-foreground font-medium leading-relaxed bg-muted/20 p-2 rounded-xl border border-border/30">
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
