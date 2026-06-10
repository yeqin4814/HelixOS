"use client"

import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  BrainCircuit, 
  Search, 
  X, 
  Zap, 
  Sparkles, 
  ArrowRight, 
  FlaskConical,
  Database,
  Network,
  BookOpen,
  Send,
  Bot,
  User,
  MessageSquare,
  FileText,
  Lightbulb,
  Activity,
  History,
  FileSearch,
  CheckCircle2,
  Clock
} from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/atomic/dialog"
import { Button } from "@/components/atomic/button"
import { Input } from "@/components/atomic/input"
import { Badge } from "@/components/atomic/badge"
import { ScrollArea } from "@/components/atomic/scroll-area"
import { cn } from "@/lib/utils"
import { useEvidenceAgent } from "@/lib/hooks/use-evidence-agent"
import { AgentMessage as Message } from "@/lib/agents/evidence-agent"

interface EvidenceAgentModalProps {
  isOpen: boolean
  onClose: () => void
  therapeuticArea?: string
  product?: string
}

export function EvidenceAgentModal({
  isOpen,
  onClose,
  therapeuticArea = "Oncology",
  product = "Daratumumab",
}: EvidenceAgentModalProps) {
  const { messages, isThinking, sendMessage } = useEvidenceAgent({ therapeuticArea, product });
  const [input, setInput] = useState("")
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
    }
  }, [messages])

  const handleSendMessage = async (text: string = input) => {
    if (!text.trim()) return;
    await sendMessage(text);
    setInput("");
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[1000px] h-[80vh] bg-background/95 backdrop-blur-3xl border-border/40 shadow-2xl rounded-lg p-0 overflow-hidden flex flex-col overscroll-behavior-contain [&>button:last-child]:hidden">
        {/* Dynamic Gradient Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/[0.08] via-transparent to-rose-500/[0.08] dark:from-indigo-500/5 dark:to-rose-500/5 pointer-events-none" />
        
        {/* Header */}
        <div className="p-8 border-b border-border/10 flex items-center justify-between relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30 shadow-[0_0_20px_rgba(99,102,241,0.2)]">
              <Bot className="w-6 h-6 text-indigo-500 dark:text-indigo-400" />
            </div>
            <div>
              <DialogTitle className="text-2xl font-black tracking-tight text-foreground font-fira uppercase flex items-center gap-3">
                Evidence Agent
                <Badge variant="outline" className="bg-amber-500/10 text-amber-600 dark:text-amber-500 border-amber-500/20 text-[8px] font-black uppercase tracking-widest px-2">Knowledge-Synced</Badge>
              </DialogTitle>
              <DialogDescription className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground mt-1">
                Orchestrating Research Intel & Study Design
              </DialogDescription>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close Agent" className="rounded-full hover:bg-muted text-muted-foreground">
            <X className="w-5 h-5" aria-hidden="true" />
          </Button>
        </div>

        {/* Chat Interface */}
        <div className="flex-1 overflow-hidden flex flex-row relative z-10">
          {/* Main Chat Area */}
          <div className="flex-1 flex flex-col min-w-0">
            <ScrollArea ref={scrollRef} className="flex-1 p-8">
              <div className="max-w-2xl mx-auto space-y-8 pb-12">
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={cn(
                      "flex gap-4",
                      msg.role === 'user' ? "flex-row-reverse" : "flex-row"
                    )}
                  >
                    <div className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center shrink-0 border",
                      msg.role === 'agent' 
                        ? "bg-indigo-500/20 border-indigo-500/30 text-indigo-500 dark:text-indigo-400" 
                        : "bg-muted border-border text-foreground"
                    )}>
                      {msg.role === 'agent' ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                    </div>
                    <div className={cn(
                      "flex flex-col gap-2 max-w-[80%]",
                      msg.role === 'user' ? "items-end" : "items-start"
                    )}>
                      <div className={cn(
                        "px-6 py-4 rounded-lg text-sm leading-relaxed",
                        msg.role === 'agent' 
                          ? "bg-card border border-border/60 text-card-foreground shadow-xl" 
                          : "bg-indigo-600 text-white font-medium shadow-lg shadow-indigo-600/20"
                      )}>
                        {msg.content.split('\n').map((line, i) => (
                          <p key={i} className={i > 0 ? "mt-2" : ""}>{line}</p>
                        ))}
                      </div>
                      <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/40 px-2">
                        {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </motion.div>
                ))}
                {isThinking && (
                  <div className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center shrink-0">
                      <Bot className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
                    </div>
                    <div className="bg-card border border-border/60 rounded-lg px-6 py-4 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary/40 animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-1.5 h-1.5 rounded-full bg-primary/40 animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-1.5 h-1.5 rounded-full bg-primary/40 animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>

            {/* Input Footer */}
            <div className="p-8 border-t border-border/10 bg-muted/20">
              <div className="max-w-2xl mx-auto relative group">
                <Input
                  value={input}
                  name="agent-query"
                  autoComplete="off"
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Ask the Evidence Agent about findings, gaps, or reports…"
                  className="h-14 pl-6 pr-32 rounded-lg bg-card border-border/60 text-foreground placeholder:text-muted-foreground/40 focus:ring-indigo-500/20 focus:border-indigo-500/40 transition-[border-color,ring] font-medium"
                />
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-2">
                   <Button 
                     onClick={() => handleSendMessage()}
                     disabled={isThinking || !input.trim()}
                     aria-label="Send message"
                     className="h-10 px-6 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-black uppercase tracking-widest gap-2 shadow-lg shadow-indigo-600/20 disabled:opacity-50 disabled:shadow-none transition-[opacity,background-color,transform]"
                   >
                     Process <Send className="w-3.5 h-3.5" aria-hidden="true" />
                   </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel: Contextual Actions */}
          <div className="w-80 border-l border-border/10 p-8 flex flex-col gap-8 bg-muted/5">
            <div>
              <h5 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-6 flex items-center gap-3">
                <Zap className="w-3 h-3 text-amber-500" />
                Quick Actions
              </h5>
              <div className="space-y-3">
                {[
                  { label: "Scientific Findings", icon: FileSearch, color: "text-indigo-500 dark:text-indigo-400", bg: "bg-indigo-500/10" },
                  { label: "Identify Gaps", icon: Lightbulb, color: "text-amber-600 dark:text-amber-500", bg: "bg-amber-500/10" },
                  { label: "Medical Intelligence", icon: BrainCircuit, color: "text-sky-600 dark:text-sky-400", bg: "bg-sky-500/10" },
                  { label: "Iterate Questions", icon: MessageSquare, color: "text-rose-500 dark:text-rose-400", bg: "bg-rose-500/10" },
                  { label: "Generate Report", icon: FileText, color: "text-emerald-600 dark:text-emerald-500", bg: "bg-emerald-500/10" }
                ].map((action, i) => (
                  <button
                    key={i}
                    onClick={() => handleSendMessage(`${action.label} for ${product} in ${therapeuticArea}`)}
                    className="w-full p-4 rounded-lg bg-card border border-border hover:border-primary/20 hover:bg-muted/50 transition-all flex items-center gap-4 group text-left"
                  >
                    <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-all group-hover:scale-110", action.bg, action.color)}>
                      <action.icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground group-hover:text-foreground transition-colors">
                      {action.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-auto space-y-6">
              <div className="p-6 rounded-lg bg-indigo-500/5 border border-indigo-500/10 space-y-3">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-foreground/80">Vault Integrity</span>
                </div>
                <p className="text-[11px] text-muted-foreground leading-relaxed italic">
                  Agent context is synchronized with your latest 12 notebook findings across 3 vaults.
                </p>
              </div>

              <div className="flex items-center justify-between px-2">
                <div className="flex items-center gap-3">
                  <History className="w-3.5 h-3.5 text-muted-foreground/30" />
                  <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/30">Action History</span>
                </div>
                <Badge variant="outline" className="text-[8px] border-border text-muted-foreground/30">Live</Badge>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
