"use client"

import React from "react"
import { Sparkles, Send } from "lucide-react"
import { Button } from "@/components/atomic/button"

interface Message {
    role: "user" | "assistant"
    content: string
}

interface EvidenceChatProps {
    history: Message[]
    input: string
    setInput: (input: string) => void
    onSend: () => void
}

export function EvidenceChat({
    history,
    input,
    setInput,
    onSend
}: EvidenceChatProps) {
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter" && input.trim()) {
            onSend()
        }
    }

    return (
        <div className="w-80 border-l border-border bg-card flex flex-col shadow-sm h-full overflow-hidden">
            <div className="p-4 border-b border-border bg-card">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-800 flex items-center justify-center">
                        <Sparkles className="h-5 w-5 text-white" />
                    </div>
                    <div>
                        <h3 className="font-bold text-[10px] uppercase tracking-wider text-muted-foreground">Strategic Agent</h3>
                        <p className="text-sm font-black text-foreground tracking-tight">Helix Co-Pilot</p>
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-auto p-4 space-y-4">
                {history.map((msg, i) => (
                    <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                        <div className={
                            `max-w-[90%] rounded-2xl px-4 py-3 text-sm shadow-sm ${msg.role === "user"
                                ? "bg-indigo-600 text-white rounded-tr-sm"
                                : "bg-card border border-border rounded-tl-sm text-muted-foreground"
                            }`
                        }>
                            <p data-testid="ai-message" className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="p-4 border-t border-border bg-card">
                <div className="relative">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Ask Research Co-Pilot…"
                        className="w-full h-11 pl-4 pr-12 rounded-xl border border-border bg-muted/30 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                    <Button
                        size="icon"
                        variant="ghost"
                        onClick={onSend}
                        disabled={!input.trim()}
                        className="absolute right-1 top-1 h-9 w-9 rounded-lg hover:bg-indigo-50 text-indigo-600"
                    >
                        <Send className="h-4 w-4" />
                    </Button>
                </div>
            </div>
        </div>
    )
}
