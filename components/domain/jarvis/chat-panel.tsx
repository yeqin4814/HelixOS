"use client"

import React, { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Send, User, Bot, Sparkles, MessageCircle, FileText, Share2, MoreVertical } from "lucide-react"
import { cn } from "@/lib/utils"

interface Message {
    id: string;
    role: "user" | "assistant";
    content: string;
    timestamp: Date;
}

export function JarvisChat() {
    const [messages, setMessages] = useState<Message[]>([
        {
            id: "1",
            role: "assistant",
            content: "Hello, I am JARVIS. How can I assist you today, Sir?",
            timestamp: new Date()
        }
    ])
    const [input, setInput] = useState("")
    const scrollRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight
        }
    }, [messages])

    const handleSend = () => {
        if (!input.trim()) return

        const userMsg: Message = {
            id: Date.now().toString(),
            role: "user",
            content: input,
            timestamp: new Date()
        }

        setMessages(prev => [...prev, userMsg])
        setInput("")

        // Mock Response
        setTimeout(() => {
            const assistantMsg: Message = {
                id: (Date.now() + 1).toString(),
                role: "assistant",
                content: "I am currently analyzing the request. Platform telemetry looks stable. Should I display the deeper lineage for that asset?",
                timestamp: new Date()
            }
            setMessages(prev => [...prev, assistantMsg])
        }, 1000)
    }

    return (
        <div className="w-[450px] flex flex-col bg-slate-900/20 border-l border-slate-800/50 glass-dark hidden lg:flex">
            {/* Chat Header */}
            <div className="p-6 border-b border-slate-800/50 flex items-center justify-between bg-slate-900/40">
                <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
                        <MessageCircle className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                        <h3 className="text-[11px] font-black uppercase tracking-widest text-slate-300">Conversation</h3>
                        <p className="text-[9px] font-bold text-slate-500 uppercase">Agentic Session Active</p>
                    </div>
                </div>
                <div className="flex items-center gap-1">
                    <button className="p-2 hover:bg-slate-800 rounded-lg transition-colors text-slate-500">
                        <Share2 className="h-3.5 w-3.5" />
                    </button>
                    <button className="p-2 hover:bg-slate-800 rounded-lg transition-colors text-slate-500">
                        <MoreVertical className="h-3.5 w-3.5" />
                    </button>
                </div>
            </div>

            {/* Chat Messages */}
            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar"
            >
                <AnimatePresence initial={false}>
                    {messages.map((msg) => (
                        <motion.div
                            key={msg.id}
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            className={cn(
                                "flex flex-col max-w-[85%] gap-2",
                                msg.role === "user" ? "ml-auto items-end" : "items-start"
                            )}
                        >
                            <div className="flex items-center gap-2">
                                <span className="text-[8px] font-black uppercase tracking-widest text-slate-500">
                                    {msg.role === "assistant" ? "JARVIS" : "COMMANDER"}
                                </span>
                                <span className="text-[8px] font-bold text-slate-700">
                                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                            <div className={cn(
                                "p-4 rounded-2xl text-[13px] leading-relaxed shadow-sm",
                                msg.role === "user"
                                    ? "bg-primary text-white rounded-tr-none"
                                    : "bg-slate-800/80 text-slate-100 rounded-tl-none border border-slate-700/50"
                            )}>
                                {msg.content}
                            </div>
                            {msg.role === "assistant" && (
                                <div className="flex gap-2">
                                    <button className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-slate-800/40 border border-slate-700/50 text-[9px] font-bold text-slate-400 hover:text-primary transition-colors">
                                        <FileText className="h-3 w-3" /> Analyze Lineage
                                    </button>
                                </div>
                            )}
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            {/* Chat Input */}
            <div className="p-6 bg-slate-900/40 border-t border-slate-800/50">
                <div className="relative flex items-center gap-2 bg-slate-950/50 border border-slate-800/50 rounded-2xl px-4 py-2 focus-within:border-primary/50 transition-all shadow-inner">
                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Type a message..."
                        className="flex-1 bg-transparent border-0 text-[13px] font-medium resize-none focus:outline-none placeholder:text-slate-600 min-h-[40px] py-2 text-slate-200"
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault()
                                handleSend()
                            }
                        }}
                    />
                    <button
                        onClick={handleSend}
                        disabled={!input.trim()}
                        className="h-10 w-10 bg-primary text-white rounded-xl shadow-lg shadow-primary/20 flex items-center justify-center hover:scale-105 active:scale-95 transition-all disabled:opacity-30 disabled:grayscale"
                    >
                        <Send className="h-4 w-4" />
                    </button>
                </div>
            </div>
        </div>
    )
}
