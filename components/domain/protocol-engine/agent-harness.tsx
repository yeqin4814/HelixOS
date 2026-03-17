"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Sparkles, X, Check, ArrowRight, MessageSquare, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"

export interface AgentSuggestion {
  id: string
  type: 'improvement' | 'warning' | 'question'
  field: 'population' | 'intervention' | 'comparison' | 'outcome' | 'general'
  originalText?: string
  suggestedText?: string
  reasoning: string
}

interface AgentHarnessProps {
  suggestions: AgentSuggestion[]
  onAccept: (suggestion: AgentSuggestion) => void
  onReject: (suggestion: AgentSuggestion) => void
  onClose: () => void
}

export default function AgentHarness({ suggestions = [], onAccept, onReject, onClose }: AgentHarnessProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  
  const currentSuggestion = suggestions[currentIndex]

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 border-l border-border shadow-2xl relative z-20 overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-border flex items-center justify-between bg-indigo-600 text-white">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 fill-white" />
          <h2 className="text-sm font-bold uppercase tracking-widest">Agentic Insight</h2>
        </div>
        <Button variant="ghost" size="icon" className="text-white hover:bg-white/10" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Suggestions List/Carousel */}
      <ScrollArea className="flex-1">
        <div className="p-6 space-y-6">
          <AnimatePresence mode="wait">
            {suggestions.length > 0 ? (
              <motion.div
                key={currentSuggestion.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                {/* Status Indicator */}
                <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                  <span>Suggestion {currentIndex + 1} of {suggestions.length}</span>
                  <span className={cn(
                    "px-2 py-0.5 rounded-full",
                    currentSuggestion.type === 'improvement' ? "bg-emerald-100 text-emerald-700" :
                    currentSuggestion.type === 'warning' ? "bg-amber-100 text-amber-700" : "bg-blue-100 text-blue-700"
                  )}>
                    {currentSuggestion.type}
                  </span>
                </div>

                {/* Insight Content */}
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/50">
                    <p className="text-sm text-slate-700 dark:text-slate-300 italic flex gap-2">
                      <MessageSquare className="h-4 w-4 text-indigo-500 shrink-0 mt-0.5" />
                      "{currentSuggestion.reasoning}"
                    </p>
                  </div>

                  {currentSuggestion.suggestedText && (
                    <div className="space-y-3">
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Suggested Change</div>
                      <Card className="border-emerald-500/20 bg-emerald-500/5 shadow-none overflow-hidden">
                        <CardContent className="p-4 text-sm text-slate-800 dark:text-slate-200">
                          {currentSuggestion.suggestedText}
                        </CardContent>
                      </Card>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-2 pt-4">
                  <Button 
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl h-12 shadow-lg shadow-indigo-600/20 font-bold gap-2"
                    onClick={() => {
                        onAccept(currentSuggestion)
                        if (currentIndex < suggestions.length - 1) setCurrentIndex(v => v + 1)
                    }}
                  >
                    <Check className="h-4 w-4" />
                    Accept Suggestion
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full rounded-xl h-12 font-bold gap-2"
                    onClick={() => {
                        onReject(currentSuggestion)
                        if (currentIndex < suggestions.length - 1) setCurrentIndex(v => v + 1)
                    }}
                  >
                    <X className="h-4 w-4" />
                    Dismiss
                  </Button>
                </div>
              </motion.div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center gap-4">
                <div className="h-16 w-16 rounded-full bg-slate-100 flex items-center justify-center">
                  <Check className="h-8 w-8 text-slate-300" />
                </div>
                <p className="text-sm text-slate-500">No active suggestions. Your protocol is aligned with identified clinical patterns.</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </ScrollArea>

      {/* Navigation Footer */}
      {suggestions.length > 1 && (
         <div className="p-4 border-t border-border flex items-center justify-between bg-slate-50 dark:bg-slate-900/50">
            <Button 
                variant="ghost" 
                size="sm" 
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex(v => v - 1)}
                 className="text-[10px] font-bold uppercase tracking-widest h-8"
            >
                Previous
            </Button>
            <Button 
                variant="ghost" 
                size="sm" 
                disabled={currentIndex === suggestions.length - 1}
                onClick={() => setCurrentIndex(v => v + 1)}
                className="text-[10px] font-bold uppercase tracking-widest h-8"
            >
                Next
            </Button>
         </div>
      )}
    </div>
  )
}
