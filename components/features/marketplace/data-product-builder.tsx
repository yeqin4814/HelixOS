"use client"

import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
    X, 
    Send, 
    Bot, 
    User, 
    Sparkles, 
    Database, 
    ShieldCheck, 
    Fingerprint,
    CheckCircle2,
    Loader2,
    PlusCircle
} from "lucide-react"
import { Button } from "@/components/atomic/button"
import { Input } from "@/components/atomic/input"
import { ScrollArea } from "@/components/atomic/scroll-area"
import { Badge } from "@/components/atomic/badge"
import { cn } from "@/lib/utils"

interface Message {
    role: 'agent' | 'user'
    content: string
    type?: 'status' | 'result' | 'chat'
}

export function DataProductBuilder({ onBack }: { onBack: () => void }) {
    const [messages, setMessages] = useState<Message[]>([
        { 
            role: 'agent', 
            content: "Welcome to the Data Products Builder. I can help you synthesize raw assets into a certified product. What are you looking to build?",
            type: 'chat'
        }
    ])
    const [inputValue, setInputValue] = useState("")
    const [isThinking, setIsThinking] = useState(false)
    const scrollRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight
        }
    }, [messages, isThinking])

    const handleSend = async () => {
        if (!inputValue.trim()) return

        const userMsg = inputValue
        setMessages(prev => [...prev, { role: 'user', content: userMsg, type: 'chat' }])
        setInputValue("")
        setIsThinking(true)

        try {
            const response = await fetch('/api/agents/marketplace-agent', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: userMsg }),
            })

            if (!response.ok) throw new Error('Agent failed to respond')

            const data = await response.json()
            setIsThinking(false)

            // Check if there are tool results or intermediate states to display
            if (data.state?.toolsUsed && data.state.toolsUsed.length > 0) {
                setMessages(prev => [...prev, { 
                    role: 'agent', 
                    content: `Agent orchestrated tools: ${data.state.toolsUsed.join(', ')}`,
                    type: 'status'
                }])
            }

            setMessages(prev => [...prev, { 
                role: 'agent', 
                content: data.response,
                type: data.state?.intent === 'create_data_product' ? 'result' : 'chat'
            }])

        } catch (error) {
            setIsThinking(false)
            setMessages(prev => [...prev, { 
                role: 'agent', 
                content: "I'm having trouble connecting to the Blackwell inference node. Please check your connection and try again.",
                type: 'chat'
            }])
        }
    }

    return (
        <div className="flex flex-col h-full bg-background/50 glass border-2 border-border/60 rounded-[32px] overflow-hidden shadow-2xl relative animate-in zoom-in-95 duration-500">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-border/50 bg-background/80 glass backdrop-blur-xl z-10">
                <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-2xl bg-primary flex items-center justify-center text-white shadow-lg shadow-primary/30">
                        <Bot className="h-6 w-6" />
                    </div>
                    <div>
                        <h2 className="text-xl font-black font-heading tracking-tight">Data Product Builder</h2>
                        <div className="flex items-center gap-2">
                            <span className="flex h-2 w-2 rounded-full bg-success animate-pulse" />
                            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Blackwell-Optimized Agent Active</span>
                        </div>
                    </div>
                </div>
                <Button variant="ghost" size="icon" onClick={onBack} className="rounded-full hover:bg-muted/50">
                    <X className="h-5 w-5" />
                </Button>
            </div>

            {/* Chat Area */}
            <ScrollArea ref={scrollRef} className="flex-1 p-6 space-y-6">
                <div className="max-w-3xl mx-auto space-y-6 pb-20">
                    {messages.map((msg, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={cn(
                                "flex gap-4",
                                msg.role === 'user' ? "flex-row-reverse" : ""
                            )}
                        >
                            <div className={cn(
                                "h-10 w-10 rounded-xl flex items-center justify-center border shrink-0",
                                msg.role === 'user' ? "bg-muted border-border" : "bg-primary/10 border-primary/20 text-primary"
                            )}>
                                {msg.role === 'user' ? <User className="h-5 w-5" /> : <Bot className="h-5 w-5" />}
                            </div>
                            
                            <div className={cn(
                                "max-w-[80%] rounded-2xl p-4 text-sm font-medium leading-relaxed shadow-sm",
                                msg.role === 'user' 
                                    ? "bg-primary text-white" 
                                    : msg.type === 'status' 
                                        ? "bg-muted/50 border border-border italic text-muted-foreground text-xs" 
                                        : "bg-background border border-border text-foreground"
                            )}>
                                {msg.content}
                                {msg.type === 'result' && (
                                    <div className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/20 space-y-3">
                                        <div className="flex items-center gap-2">
                                            <Database className="h-4 w-4 text-primary" />
                                            <span className="font-bold text-primary">Generated Product Shell</span>
                                        </div>
                                        <div className="grid grid-cols-2 gap-2">
                                            <Badge variant="outline" className="bg-background border-border">98% Trust</Badge>
                                            <Badge variant="outline" className="bg-background border-border">HIPAA Gold</Badge>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    ))}
                    {isThinking && (
                        <div className="flex gap-4">
                            <div className="h-10 w-10 rounded-xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center">
                                <Bot className="h-5 w-5" />
                            </div>
                            <div className="bg-muted/30 border border-border rounded-2xl p-4 flex items-center gap-3">
                                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                                <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Agentic Reasoning...</span>
                            </div>
                        </div>
                    )}
                </div>
            </ScrollArea>

            {/* Input Area */}
            <div className="p-6 bg-background/80 glass border-t border-border/50">
                <div className="max-w-3xl mx-auto flex gap-3">
                    <Input 
                        placeholder="Describe the product you want to synthesize..."
                        className="h-14 bg-muted/30 border-border rounded-2xl font-medium focus-visible:ring-primary/20"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                    />
                    <Button 
                        onClick={handleSend}
                        disabled={isThinking || !inputValue.trim()}
                        className="h-14 w-14 rounded-2xl bg-primary text-white shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all p-0"
                    >
                        <Send className="h-6 w-6" />
                    </Button>
                </div>
                <div className="max-w-3xl mx-auto mt-4 flex items-center justify-center gap-4">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest">
                        <Fingerprint className="h-3 w-3" /> Digital Twin Verified
                    </div>
                    <div className="h-4 w-[1px] bg-border" />
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest">
                        <CheckCircle2 className="h-3 w-3" /> Policy Guardrails Active
                    </div>
                </div>
            </div>

            {/* Background Decorative */}
            <div className="absolute inset-0 pointer-events-none opacity-[0.03] overflow-hidden -z-10">
                <Database className="absolute -top-20 -left-20 h-96 w-96 rotate-12" />
                <Bot className="absolute -bottom-20 -right-20 h-96 w-96 -rotate-12" />
            </div>
        </div>
    )
}
