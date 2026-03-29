"use client"

import { motion, AnimatePresence } from "framer-motion"
import { 
  Sparkles, 
  BrainCircuit, 
  ArrowRight,
  Globe,
  Loader2,
  Search,
  Send,
  PanelRightClose,
  PanelRightOpen,
  History,
  Settings2,
  Radar
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useState, useRef, useEffect } from "react"

export interface Message {
  role: 'agent' | 'user'
  content: string
  timestamp: Date
  status?: 'thinking' | 'done' | 'error'
}

interface SidebarScoutProps {
  messages: Message[]
  isThinking: boolean
  onSendMessage: (msg: string) => void
  onToggleSidebar: () => void
  isOpen: boolean
}

export function SidebarScout({ 
  messages, 
  isThinking, 
  onSendMessage, 
  onToggleSidebar,
  isOpen 
}: SidebarScoutProps) {
  const [inputValue, setInputValue] = useState("")
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, isThinking])

  const handleSend = () => {
    if (inputValue.trim() && !isThinking) {
      onSendMessage(inputValue)
      setInputValue("")
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <motion.div
      initial={false}
      animate={{ 
        width: isOpen ? 380 : 64,
      }}
      className={cn(
        "relative h-[calc(100vh-8rem)] bg-background/80 border-l border-border backdrop-blur-3xl transition-all duration-500 overflow-hidden flex flex-col group/sidebar",
        !isOpen && "items-center py-6"
      )}
    >
      {/* Sidebar Header */}
      <div className={cn(
          "flex items-center justify-between px-5 pt-5 mb-5 shrink-0",
          !isOpen && "flex-col gap-8 px-0"
      )}>
        {isOpen ? (
          <div className="flex items-center gap-3">
             <div className="relative">
                <div className="w-10 h-10 rounded-2xl bg-primary flex items-center justify-center shadow-premium">
                    <Radar className="w-5 h-5 text-white" />
                </div>
                {isThinking && (
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-background border-2 border-background flex items-center justify-center text-primary">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary animate-ping" />
                  </div>
                )}
             </div>
             <div>
                <h4 className="text-sm font-black uppercase tracking-[0.2em] text-foreground">Discovery Scout</h4>
                <div className="flex items-center gap-1.5 text-[10px] text-primary font-bold tracking-widest">
                    <div className={cn("w-1.5 h-1.5 rounded-full", isThinking ? "bg-primary animate-pulse" : "bg-emerald-500")} />
                    {isThinking ? "PROBING GRAPHS" : "MISSION READY"}
                </div>
             </div>
          </div>
        ) : (
          <div className="relative group/mini group-hover/sidebar:scale-110 transition-transform cursor-pointer" onClick={onToggleSidebar}>
                <div className="w-10 h-10 rounded-2xl bg-primary/10 border border-primary/30 flex items-center justify-center">
                    <Radar className={cn("w-5 h-5", isThinking ? "text-primary animate-pulse" : "text-muted-foreground")} />
                </div>
                {isThinking && <div className="absolute -bottom-1 -right-1 w-2.5 h-2.5 bg-primary rounded-full border-2 border-background" />}
          </div>
        )}

        <Button 
          variant="ghost" 
          size="icon" 
          onClick={onToggleSidebar}
          className={cn(
            "h-8 w-8 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-all",
            !isOpen && "mt-10"
          )}
        >
          {isOpen ? <PanelRightClose className="w-4 h-4" /> : <PanelRightOpen className="w-4 h-4" />}
        </Button>
      </div>

      <Separator className="bg-border" />

      {/* Main Chat Area */}
      {isOpen && (
        <>
            <ScrollArea className="flex-1 px-5 py-6">
                <div className="space-y-6">
                    <AnimatePresence initial={false}>
                        {messages.map((message, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                className={cn(
                                    "flex flex-col max-w-[90%]",
                                    message.role === 'user' ? "ml-auto" : "mr-auto"
                                )}
                            >
                                <div className={cn(
                                    "px-4 py-3 rounded-2xl text-sm leading-relaxed",
                                    message.role === 'user' 
                                        ? "bg-primary text-primary-foreground font-medium rounded-tr-none shadow-premium" 
                                        : "bg-muted border border-border text-foreground rounded-tl-none shadow-sm"
                                )}>
                                    {message.content}
                                </div>
                                <span className="text-[10px] text-muted-foreground/50 mt-1 px-1 font-bold uppercase tracking-tighter">
                                    {message.role === 'user' ? "Principal Investigator" : "Discovery Scout"}
                                </span>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                    
                    {isThinking && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="flex flex-col max-w-[90%] mr-auto"
                        >
                            <div className="px-4 py-4 rounded-2xl bg-muted/50 border border-dashed border-border text-primary rounded-tl-none flex items-center gap-3">
                                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                                <div className="space-y-1">
                                    <p className="text-[10px] font-black tracking-widest uppercase opacity-70">Linking Entities</p>
                                    <div className="flex gap-1 h-1">
                                         {[0, 1, 2].map(i => <div key={i} className="w-10 h-full bg-primary/20 rounded-full overflow-hidden relative">
                                            <motion.div 
                                                animate={{ left: ['-100%', '100%'] }} 
                                                transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.3 }}
                                                className="absolute top-0 w-full h-full bg-primary/50" 
                                            />
                                         </div>)}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </div>
                <div ref={scrollRef} />
            </ScrollArea>

            {/* Input Footer */}
            <div className="p-5 shrink-0 bg-card/30 border-t border-border">
                <div className="relative group">
                    <div className="relative flex bg-background border border-border rounded-xl overflow-hidden focus-within:border-primary/50 focus-within:ring-4 focus-within:ring-primary/10 transition-all shadow-premium">
                        <textarea 
                            rows={1}
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Re-rank findings based on..."
                            className="flex-1 bg-transparent px-4 py-3 text-foreground text-sm outline-none resize-none placeholder:text-muted-foreground/40 font-medium"
                        />
                        <button 
                            onClick={handleSend}
                            disabled={!inputValue.trim() || isThinking}
                            className={cn(
                                "px-4 py-2 text-primary hover:text-primary/80 transition-all flex items-center justify-center shrink-0",
                                (!inputValue.trim() || isThinking) && "opacity-30"
                            )}
                        >
                            <Send className="w-5 h-5" />
                        </button>
                    </div>
                </div>
                <div className="mt-3 flex items-center justify-between px-1">
                    <div className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground/50 uppercase tracking-widest">
                        <Sparkles className="w-3 h-3 text-primary animate-pulse" /> RL Loop Active
                    </div>
                    <Button variant="ghost" size="sm" className="h-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 hover:text-primary transition-colors">
                        Clear Path
                    </Button>
                </div>
            </div>
        </>
      )}

      {/* Mini View Options */}
      {!isOpen && (
        <div className="flex flex-col gap-4 mt-auto pb-6">
             <TooltipProvider>
                <Tooltip delayDuration={0}>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-10 w-10 text-muted-foreground hover:text-primary hover:bg-muted rounded-xl transition-all">
                        <History className="w-5 h-5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="right">Mission History</TooltipContent>
                </Tooltip>
             </TooltipProvider>
             <TooltipProvider>
                <Tooltip delayDuration={0}>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-10 w-10 text-muted-foreground hover:text-primary hover:bg-muted rounded-xl transition-all">
                        <Settings2 className="w-5 h-5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="right">Scout Config</TooltipContent>
                </Tooltip>
             </TooltipProvider>
        </div>
      )}
    </motion.div>
  )
}
