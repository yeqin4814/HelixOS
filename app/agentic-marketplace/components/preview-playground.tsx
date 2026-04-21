"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Send, BarChart3, PieChart, Activity, ShieldCheck, ArrowRight, MessageSquareCode } from "lucide-react"
import { Button } from "@/components/atomic/button"
import { cn } from "@/lib/utils"

interface PreviewPlaygroundProps {
    assetName: string
    onBack: () => void
    onStartNegotiation?: () => void
    className?: string
}

export function PreviewPlayground({ assetName, onBack, onStartNegotiation, className }: PreviewPlaygroundProps) {
    const [messages, setMessages] = useState([
        { role: "analyst", content: `Hello! I'm the **In-Situ Analyst**. I've spun up a temporary sandbox for **${assetName}**. What would you like to know about this data?` }
    ])
    const [inputValue, setInputValue] = useState("")
    const [showViz, setShowViz] = useState(false)


    const handleSendMessage = () => {
        if (!inputValue) return

        const userText = inputValue.toLowerCase()
        const isRequestingViz = userText.includes("visual") || userText.includes("graph") || userText.includes("chart") || userText.includes("show me") || userText.includes("see");

        const newMessages = [...messages, { role: "user", content: inputValue }]
        setMessages(newMessages)
        setInputValue("")

        if (isRequestingViz && messages.length > 1) {
            // User is asking for the visualization after the initial analysis
            setTimeout(() => {
                setShowViz(true)
                setMessages(prev => [...prev, {
                    role: "analyst",
                    content: `Rendering the therapeutic efficacy visualization now. The data shows a statistically significant response pattern.`
                }])
            }, 500)
        } else if (messages.length <= 1) {
            // First user message -> do the analysis
            setTimeout(() => {
                setMessages(prev => [...prev, {
                    role: "analyst",
                    content: `I've analyzed the sample for **${assetName}**. Based on your intent, I've verified the data against the **Pharma Quality Framework (GxP)**. Volume looks sufficient for statistical significance, and I've confirmed high Reliability via the upstream lineage. I've also generated a visualization of therapeutic efficacy across the cohort.`
                }])
            }, 1000)
        } else {
            setTimeout(() => {
                setMessages(prev => [...prev, {
                    role: "analyst",
                    content: `I can pull more metrics or display the chart if you'd like to see it.`
                }])
            }, 500)
        }
    }

    return (
        <div className={cn("flex-1 flex flex-col min-h-0 bg-background/30 rounded-[24px] border border-border overflow-hidden", className)}>
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border bg-background/50 backdrop-blur-xl">
                <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                        <h2 className="text-sm font-black text-foreground tracking-tight uppercase italic font-heading">Analyst Sandbox</h2>
                    </div>
                    <p className="text-[10px] text-muted-foreground font-bold tracking-widest uppercase opacity-60">{assetName}</p>
                </div>
                <Button variant="ghost" size="sm" onClick={onBack} className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground p-0 hover:bg-transparent h-auto">
                    ← Back
                </Button>
            </div>
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* Viz Area */}
                <AnimatePresence>
                    {showViz && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "50%", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="p-6 border-b border-border bg-muted/20 relative overflow-hidden"
                        >
                            <div className="absolute top-4 right-4 z-10">
                                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-bold text-emerald-600">
                                    <ShieldCheck className="h-3 w-3" />
                                    GUARDIAN SHIELD ACTIVE
                                </div>
                            </div>

                            <div className="flex flex-col gap-4 h-full">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40">Analyst Visualization</h3>
                                    <div className="flex gap-1">
                                        <div className="h-6 w-6 rounded bg-muted flex items-center justify-center"><BarChart3 className="h-3 w-3 text-primary" /></div>
                                        <div className="h-6 w-6 rounded bg-muted flex items-center justify-center"><PieChart className="h-3 w-3 text-muted-foreground" /></div>
                                    </div>
                                </div>

                                <div className="flex-1 flex items-end justify-between gap-2 px-4 pb-4">
                                    {[65, 40, 85, 55, 95, 70, 30, 60].map((h, i) => (
                                        <motion.div
                                            key={i}
                                            initial={{ height: 0 }}
                                            animate={{ height: `${h}%` }}
                                            transition={{ delay: 0.5 + (i * 0.05) }}
                                            className="flex-1 bg-gradient-to-t from-primary/10 via-primary/50 to-primary/30 rounded-t-lg shadow-sm border-t border-primary/20"
                                        />
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Chat Area */}
                <div className="flex-1 flex flex-col bg-background overflow-hidden font-medium">
                    <div className="flex-1 overflow-y-auto p-6 space-y-4 no-scrollbar">
                        {messages.map((msg, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, x: msg.role === "user" ? 10 : -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className={cn(
                                    "max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed",
                                    msg.role === "user"
                                        ? "ml-auto bg-primary text-white font-bold"
                                        : "bg-muted/50 text-foreground border border-border"
                                )}
                            >
                                {msg.content}
                            </motion.div>
                        ))}
                    </div>

                    {/* Input */}
                    <div className="p-4 bg-background border-t border-border">
                        <div className="flex items-center gap-3 px-4 py-2 rounded-2xl bg-muted border border-border focus-within:border-primary/50 transition-all">
                            <MessageSquareCode className="h-5 w-5 text-muted-foreground/40" />
                            <input
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                                placeholder="Ask the Analyst about this data…"
                                className="flex-1 bg-transparent border-0 py-2 focus:outline-none placeholder:text-muted-foreground/20 text-sm font-medium text-foreground"
                            />
                            <button
                                onClick={handleSendMessage}
                                className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center hover:bg-primary hover:text-white transition-all"
                            >
                                <Send className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer Action */}
            <div className="p-4 border-t border-border bg-background/50">
                <Button
                    onClick={onStartNegotiation}
                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold h-10 rounded-xl shadow-lg shadow-emerald-600/10 text-xs"
                >
                    I'd like to proceed — Start DUA process
                    <ArrowRight className="ml-2 h-3.5 w-3.5" />
                </Button>
            </div>
        </div>
    )
}
