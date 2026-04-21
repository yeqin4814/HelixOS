"use client"

import { useState } from "react"
import { Send, BrainCircuit, User, Loader2 } from "lucide-react"
import { Button } from "@/components/atomic/button"
import { Input } from "@/components/atomic/input"
import { ScrollArea } from "@/components/atomic/scroll-area"
import { cn } from "@/lib/utils"
import { Message } from "@/types/research"

interface AgentChatProps {
  messages: Message[]
  onSendMessage: (msg: string) => void
  context?: string
  disabled?: boolean
}

export function AgentChat({ messages, onSendMessage, context, disabled }: AgentChatProps) {
  const [input, setInput] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || disabled) return
    onSendMessage(input.trim())
    setInput("")
  }

  return (
    <div className="flex flex-col h-[400px] border border-border rounded-[2.5rem] bg-muted/10 overflow-hidden shadow-inner">
      <div className="p-4 border-b border-border bg-background/40 flex items-center justify-between">
        <div className="flex items-center gap-2">
           <BrainCircuit className="w-3.5 h-3.5 text-primary" />
           <span className="text-[10px] font-black uppercase tracking-widest">Synthesis Oracle</span>
        </div>
        {context && (
           <span className="text-[8px] font-black uppercase text-muted-foreground/40 bg-muted px-2 py-0.5 rounded-sm truncate max-w-[150px]">
             Topic: {context}
           </span>
        )}
      </div>

      <ScrollArea className="flex-1 p-6">
        <div className="space-y-6 pb-4">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 opacity-30 text-center space-y-4">
               <BrainCircuit className="w-10 h-10" />
               <p className="text-[10px] font-black uppercase tracking-widest">Active Intelligence awaiting query</p>
            </div>
          ) : (
            messages.map((m, i) => (
              <div key={i} className={cn("flex flex-col", m.role === 'user' ? "items-end" : "items-start")}>
                 <div className={cn(
                    "max-w-[85%] p-4 rounded-3xl text-[13px] leading-relaxed font-medium shadow-sm transition-all",
                    m.role === 'user' 
                      ? "bg-primary text-white rounded-tr-sm" 
                      : "bg-background border border-border rounded-tl-sm"
                 )}>
                   {m.content}
                 </div>
                 <span className="text-[8px] font-black uppercase text-muted-foreground/40 mt-1.5 px-2">
                    {m.role === 'user' ? 'Scientist' : 'Intelligence'}
                 </span>
              </div>
            ))
          )}
        </div>
      </ScrollArea>

      <form onSubmit={handleSubmit} className="p-4 bg-background/60 border-t border-border">
        <div className="flex items-center gap-3">
          <Input 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={disabled ? "Select topic to activate chat..." : "Ask the Oracle..."}
            disabled={disabled}
            className="flex-1 h-10 rounded-2xl bg-muted/50 border-border/50 text-xs font-bold focus-visible:ring-primary/20"
          />
          <Button 
            type="submit" 
            size="icon" 
            disabled={disabled || !input.trim()}
            className="h-10 w-10 rounded-2xl shadow-premium shrink-0"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </form>
    </div>
  )
}
