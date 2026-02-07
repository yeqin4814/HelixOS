"use client"

import { useState, useEffect } from "react"
import { createPortal } from "react-dom"
import { X, Send, Bot, User, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"

interface AccessRequestModalProps {
    isOpen: boolean
    onClose: () => void
    assetTitle: string
}

export function AccessRequestModal({ isOpen, onClose, assetTitle }: AccessRequestModalProps) {
    const [step, setStep] = useState<"initial" | "chat" | "approved">("initial")
    const [message, setMessage] = useState("")

    if (!isOpen) return null

    const handleSend = () => {
        if (!message.trim()) return
        // Simulate Agent processing
        setTimeout(() => {
            setStep("approved")
        }, 1500)
        setStep("chat")
    }

    const [mounted, setMounted] = useState(false)
    useEffect(() => setMounted(true), [])

    if (!isOpen || !mounted) return null

    return createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="relative w-full max-w-lg rounded-xl border border-border bg-background shadow-2xl animate-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-border p-4">
                    <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <Bot className="h-5 w-5" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-foreground">Access Assistant</h3>
                            <p className="text-xs text-muted-foreground">Requesting: {assetTitle}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="rounded-full p-1 hover:bg-muted transition-colors">
                        <X className="h-4 w-4 text-muted-foreground" />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 min-h-[300px] flex flex-col">
                    {step === "initial" && (
                        <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4">
                            <div className="h-12 w-12 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center mb-2">
                                <ShieldCheck className="h-6 w-6" /> {/* Will fix import below */}
                            </div>
                            <h4 className="text-lg font-medium">Why do you need access?</h4>
                            <p className="text-sm text-muted-foreground max-w-xs">
                                Please describe your use case. The AI Governance Agent will review your request against current policies.
                            </p>
                        </div>
                    )}

                    {step === "chat" && (
                        <div className="flex-1 space-y-4">
                            {/* User Message */}
                            <div className="flex justify-end">
                                <div className="bg-primary text-primary-foreground px-4 py-2 rounded-2xl rounded-tr-sm text-sm max-w-[80%]">
                                    {message}
                                </div>
                            </div>
                            {/* Agent Thinking */}
                            <div className="flex items-start gap-3">
                                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                                    <Bot className="h-4 w-4" />
                                </div>
                                <div className="bg-muted px-4 py-2 rounded-2xl rounded-tl-sm text-sm text-muted-foreground animate-pulse">
                                    Reviewing against governance policies...
                                </div>
                            </div>
                        </div>
                    )}

                    {step === "approved" && (
                        <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
                            <div className="h-16 w-16 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center mb-2">
                                <CheckCircle2 className="h-8 w-8" />
                            </div>
                            <h4 className="text-xl font-bold text-emerald-600">Access Approved</h4>
                            <p className="text-sm text-muted-foreground max-w-xs">
                                The agent has verified your use case. You have been granted provisional access for 30 days.
                            </p>
                            <div className="bg-muted/50 p-3 rounded-md text-xs text-left w-full border border-border mt-2">
                                <div className="font-semibold mb-1">Policy Check:</div>
                                <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                                    <li>Data Classification: Low Sensitivity (Passed)</li>
                                    <li>Role Eligibility: Analyst (Passed)</li>
                                    <li>Purpose: Research (Passed)</li>
                                </ul>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-border bg-muted/20">
                    {step === "approved" ? (
                        <Button onClick={onClose} className="w-full bg-emerald-600 hover:bg-emerald-700">
                            Open Asset
                        </Button>
                    ) : (
                        <div className="flex gap-2">
                            <input
                                type="text"
                                placeholder="Describe your use case..."
                                className="flex-1 h-10 px-3 rounded-md border border-input bg-background/50 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                                disabled={step === "chat"}
                            />
                            <Button
                                onClick={handleSend}
                                disabled={!message.trim() || step === "chat"}
                                size="icon"
                            >
                                <Send className="h-4 w-4" />
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </div>,
        document.body
    )
}

function ShieldCheck({ className }: { className?: string }) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
        >
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
            <path d="m9 12 2 2 4-4" />
        </svg>
    )
}
