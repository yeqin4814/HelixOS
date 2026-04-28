"use client"

import { useState } from "react"
import { createPortal } from "react-dom"
import { X, Lock, ArrowRight, ShieldCheck } from "lucide-react"
import { Button } from "@/components/atomic/button"
import { Input } from "@/components/atomic/input"
import { Label } from "@/components/atomic/label"

interface PasswordChallengeModalProps {
    isOpen: boolean
    onClose: () => void
    onSuccess: () => void
    targetRole: "admin" | "business_user" | "operations_lead" | "cdo" | "scientist" | "medtech_user"
}

export function PasswordChallengeModal({
    isOpen,
    onClose,
    onSuccess,
    targetRole
}: PasswordChallengeModalProps) {
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const [isLoading, setIsLoading] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError("")
        setIsLoading(true)

        // Simulate a tiny delay for UX
        await new Promise(resolve => setTimeout(resolve, 600))

        if (password === "HelixOS2026") {
            onSuccess()
            onClose()
            setPassword("") // Reset for next time
        } else {
            setError("Incorrect password")
        }
        setIsLoading(false)
    }

    if (!isOpen) return null

    // Portal to document.body to ensure it overlays everything
    if (typeof document === "undefined") return null

    return createPortal(
        <div
            className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={onClose}
        >
            <div
                className="relative w-full max-w-md rounded-xl border border-border bg-background shadow-2xl overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-4 duration-300"
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-muted/30">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary ring-4 ring-primary/5">
                            <ShieldCheck className="h-5 w-5" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-foreground">Security Check</h3>
                            <p className="text-xs text-muted-foreground">Authentication Required</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="rounded-full p-2 hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 space-y-4">
                    <div className="space-y-2 text-center">
                        <p className="text-sm text-foreground">
                            You are about to switch to the <span className="font-medium text-primary">
                                {{
                                    admin: "Management Team",
                                    business_user: "Business User",
                                    operations_lead: "Operations Lead",
                                    cdo: "Chief Data Officer",
                                    scientist: "Research Scientist",
                                    medtech_user: "MedTech User"
                                }[targetRole]}
                            </span> persona.
                        </p>
                        <p className="text-xs text-muted-foreground">
                            Please enter the secure access code to proceed.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4 pt-2">
                        <div className="space-y-2">
                            <Label htmlFor="password">Access Code</Label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    id="password"
                                    type="password"
                                    placeholder="Enter access code…"
                                    className="pl-9"
                                    value={password}
                                    onChange={e => {
                                        setPassword(e.target.value)
                                        setError("")
                                    }}
                                    autoFocus
                                />
                            </div>
                            {error && (
                                <p className="text-xs text-destructive font-medium animate-in slide-in-from-left-1">
                                    {error}
                                </p>
                            )}
                        </div>

                        <div className="flex gap-3 pt-2">
                            <Button variant="outline" type="button" className="flex-1" onClick={onClose}>
                                Cancel
                            </Button>
                            <Button type="submit" className="flex-1" disabled={isLoading || !password}>
                                {isLoading ? "Verifying..." : "Authenticate"}
                                {!isLoading && <ArrowRight className="ml-2 h-4 w-4" />}
                            </Button>
                        </div>

                        {process.env.NEXT_PUBLIC_DEMO_MODE === 'true' && (
                            <div className="pt-2">
                                <Button 
                                    variant="secondary" 
                                    type="button" 
                                    className="w-full bg-primary/10 text-primary border-primary/20 hover:bg-primary/20"
                                    onClick={() => {
                                        onSuccess()
                                        onClose()
                                    }}
                                >
                                    Demo Bypass (No Password Required)
                                </Button>
                            </div>
                        )}
                    </form>
                </div>

                {/* Footer hint */}
                <div className="px-6 py-3 bg-muted/20 border-t border-border flex justify-center">
                    <p className="text-[10px] text-muted-foreground">
                        Authorized Personnel Only • Helix OS Security
                    </p>
                </div>
            </div>
        </div>,
        document.body
    )
}
