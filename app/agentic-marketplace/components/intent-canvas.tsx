"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Search, Sparkles, Send, Target, Layout } from "lucide-react"
import { cn } from "@/lib/utils"

interface IntentCanvasProps {
    onIntentDeclared: (intent: string) => void
}

export function IntentCanvas({ onIntentDeclared }: IntentCanvasProps) {
    const [intent, setIntent] = useState("")
    const [isFocused, setIsFocused] = useState(false)

    const suggestions = [
        "Find patient cohorts with high screen failure rates in cardiology",
        "Analyze therapeutic efficacy for Brand X vs competitors in APAC",
        "Identify HCPs with high adoption of oncology-related biomarkers",
        "Assess data quality for the latest supply chain ingestion"
    ]

    return (
        <div className="w-full max-w-4xl mx-auto py-2 px-4">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col gap-4 text-center"
            >
                <div className="space-y-2">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary">
                        <Sparkles className="h-4 w-4" />
                        <span className="text-[10px] font-bold uppercase tracking-widest">Shopper Agent Active</span>
                    </div>
                    <h1 className="text-xl md:text-2xl font-heading font-black tracking-tight text-foreground leading-tight">
                        What&apos;s the <span className="text-primary">business or research objective</span> you have in mind?
                    </h1>
                    <p className="text-muted-foreground max-w-2xl mx-auto font-medium text-xs">
                        Describe your business problem in natural language. Our Shopper agent will synthesize your needs and broker the right data assets.
                    </p>
                </div>

                {/* Intent Input Area */}
                <div className="relative group">
                    <div className={cn(
                        "absolute -inset-1 bg-gradient-to-r from-primary/20 to-primary/10 rounded-3xl blur opacity-25 group-hover:opacity-100 transition duration-1000 group-hover:duration-200",
                        isFocused && "opacity-100 brightness-110"
                    )} />
                    <div className="relative flex flex-col gap-4 rounded-3xl bg-background/80 glass border border-border p-4 shadow-2xl focus-within:border-primary/50 transition-all">
                        <div className="flex items-center gap-4 px-4 py-2">
                            <Target className="h-6 w-6 text-primary" />
                            <textarea
                                value={intent}
                                onChange={(e) => setIntent(e.target.value)}
                                onFocus={() => setIsFocused(true)}
                                onBlur={() => setIsFocused(false)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey && intent) {
                                        e.preventDefault();
                                        onIntentDeclared(intent);
                                    }
                                }}
                                placeholder="I'm looking for patient segments in Europe to optimize site selection for trial B…"
                                className="flex-1 bg-transparent border-0 text-base font-medium resize-none focus:outline-none placeholder:text-muted-foreground/30 min-h-[48px] py-1 text-foreground"
                            />
                        </div>
                        <div className="flex items-center justify-end px-3 pb-1">
                            <button
                                onClick={() => intent && onIntentDeclared(intent)}
                                disabled={!intent}
                                className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary text-white shadow-lg shadow-primary/20 hover:scale-110 active:scale-95 transition-all disabled:opacity-50 disabled:grayscale"
                            >
                                <Send className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Suggestions */}
                <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-3 justify-center">
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40">Common Data Questions</span>
                        <div className="h-[1px] w-12 bg-border/20" />
                    </div>
                    <div className="flex flex-wrap justify-center gap-2">
                        {suggestions.map((suggestion, i) => (
                            <motion.button
                                key={i}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.5 + (i * 0.1) }}
                                onClick={() => setIntent(suggestion)}
                                className="px-4 py-2 rounded-xl bg-white/50 glass border border-border text-[11px] font-bold text-muted-foreground hover:bg-primary/5 hover:border-primary/30 hover:text-primary transition-all text-left max-w-xs"
                            >
                                {suggestion}
                            </motion.button>
                        ))}
                    </div>
                </div>
            </motion.div>
        </div>
    )
}
