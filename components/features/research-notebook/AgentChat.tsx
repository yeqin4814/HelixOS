"use client"

import { useState, useRef, useEffect } from "react"
import { Send, BrainCircuit, Loader2, Trash2 } from "lucide-react"
import { Button } from "@/components/atomic/button"
import { Input } from "@/components/atomic/input"
import { ScrollArea } from "@/components/atomic/scroll-area"
import { cn } from "@/lib/utils"
import { Message, SynthesisSummary, ChatMessage } from "@/types/research"
import { sendSynthesisChatMessage } from "@/lib/actions/research/chat-agent-actions"

interface AgentChatProps {
  messages?: Message[]
  onSendMessage?: (msg: string) => void
  context?: string
  disabled?: boolean
  // New synthesis-specific props
  synthesis?: SynthesisSummary
  isLoadingSynthesisChat?: boolean
  onSynthesisChatMessage?: (message: string) => Promise<string>
}

export function AgentChat({ 
  messages = [],
  onSendMessage, 
  context, 
  disabled,
  synthesis,
  isLoadingSynthesisChat,
  onSynthesisChatMessage
}: AgentChatProps) {
  const [input, setInput] = useState("")
  const [synthesisMessages, setSynthesisMessages] = useState<ChatMessage[]>([])
  const [error, setError] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  // Use synthesis messages if synthesis prop is provided, otherwise use regular messages
  const displayMessages = synthesis ? synthesisMessages : messages

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [displayMessages])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || disabled) return

    if (synthesis && onSynthesisChatMessage) {
      // Handle synthesis chat
      const userMessage: ChatMessage = {
        role: 'user',
        content: input,
        timestamp: new Date()
      }
      setSynthesisMessages(prev => [...prev, userMessage])
      const submitted = input
      setInput("")
      setError(null)

      try {
        // Server action routes via voltagent-config → llama-server (Qwen 35B) on Blackwell.
        // Previously called https://ollama.clinivisa.com/v1/chat/completions directly from the
        // browser, which exposed the model endpoint and pinned us to Ollama.
        const result = await sendSynthesisChatMessage(
          synthesis,
          synthesisMessages,
          submitted
        )

        if (!result.success || !result.data) {
          throw new Error(result.error || 'Failed to get response from AI')
        }

        const assistantMessage: ChatMessage = {
          role: 'assistant',
          content: result.data,
          timestamp: new Date()
        }
        setSynthesisMessages(prev => [...prev, assistantMessage])
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to send message'
        setError(errorMessage)
        // Remove user message on error
        setSynthesisMessages(prev => prev.slice(0, -1))
      }
    } else if (onSendMessage) {
      // Handle regular chat
      onSendMessage(input.trim())
      setInput("")
    }
  }

  const handleClearSynthesisChat = () => {
    setSynthesisMessages([])
    setError(null)
  }

  return (
    <div className="flex flex-col h-[400px] border border-border rounded-lg bg-muted/10 overflow-hidden shadow-inner">
      <div className="p-4 border-b border-border bg-background/40 flex items-center justify-between">
        <div className="flex items-center gap-2">
           <BrainCircuit className="w-3.5 h-3.5 text-primary" />
           <span className="text-[10px] font-black uppercase tracking-widest">Synthesis Oracle</span>
        </div>
        <div className="flex items-center gap-2">
          {synthesis && synthesisMessages.length > 0 && (
            <Button 
              size="sm" 
              variant="ghost"
              onClick={handleClearSynthesisChat}
              className="h-6 w-6 p-0"
            >
              <Trash2 className="w-3 h-3" />
            </Button>
          )}
          {context && (
             <span className="text-[8px] font-black uppercase text-muted-foreground/40 bg-muted px-2 py-0.5 rounded-sm truncate max-w-[150px]">
               Topic: {context}
             </span>
          )}
        </div>
      </div>

      <ScrollArea className="flex-1 p-6">
        <div className="space-y-6 pb-4">
          {displayMessages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 opacity-30 text-center space-y-4">
               <BrainCircuit className="w-10 h-10" />
               <p className="text-[10px] font-black uppercase tracking-widest">Active Intelligence awaiting query</p>
            </div>
          ) : (
            displayMessages.map((m, i) => {
              const isUserMessage = 'role' in m && m.role === 'user'
              const messageContent = 'content' in m ? m.content : ''
              return (
                <div key={i} className={cn("flex flex-col", isUserMessage ? "items-end" : "items-start")}>
                   <div className={cn(
                      "max-w-[85%] p-4 rounded-lg text-[13px] leading-relaxed font-medium shadow-sm transition-all",
                      isUserMessage 
                        ? "bg-primary text-white rounded-tr-sm" 
                        : "bg-background border border-border rounded-tl-sm"
                   )}>
                     {messageContent}
                   </div>
                   <span className="text-[8px] font-black uppercase text-muted-foreground/40 mt-1.5 px-2">
                      {isUserMessage ? 'Scientist' : 'Intelligence'}
                   </span>
                </div>
              )
            })
          )}
          {isLoadingSynthesisChat && (
            <div className="flex flex-col items-start">
              <div className="bg-background border border-border rounded-lg rounded-tl-sm p-4">
                <Loader2 className="w-4 h-4 animate-spin" />
              </div>
            </div>
          )}
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded text-xs text-red-700">
              {error}
            </div>
          )}
        </div>
        <div ref={scrollRef} />
      </ScrollArea>

      <form onSubmit={handleSubmit} className="p-4 bg-background/60 border-t border-border">
        <div className="flex items-center gap-3">
          <Input 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={disabled ? "Select topic to activate chat..." : "Ask the Oracle..."}
            disabled={disabled || isLoadingSynthesisChat}
            className="flex-1 h-10 rounded-lg bg-muted/50 border-border/50 text-xs font-bold focus-visible:ring-primary/20"
          />
          <Button 
            type="submit" 
            size="icon" 
            disabled={disabled || !input.trim() || isLoadingSynthesisChat}
            className="h-10 w-10 rounded-lg shadow-premium shrink-0"
          >
            {isLoadingSynthesisChat ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}
