"use client"

import { useState } from "react"
import { Shield, ArrowRight, Lock } from "lucide-react"
import { Button } from "@/components/atomic/button"
import { Input } from "@/components/atomic/input"
import { cn } from "@/lib/utils"

interface LockScreenProps {
    onUnlock: () => void
}

export function LockScreen({ onUnlock }: LockScreenProps) {
    const [password, setPassword] = useState("")
    const [error, setError] = useState(false)
    const [isLoading, setIsLoading] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsLoading(true)
        setError(false)

        // Artificial delay for security feeling
        await new Promise(resolve => setTimeout(resolve, 800))

        if (password === "HelixOS2026") {
            onUnlock()
        } else {
            setError(true)
            setIsLoading(false)
        }
    }

    return (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-background">
            <div className="w-full max-w-md p-8 animate-in fade-in zoom-in-95 duration-500">
                <div className="flex flex-col items-center text-center space-y-6">
                    <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center ring-8 ring-primary/5">
                        <Shield className="h-8 w-8 text-primary" />
                    </div>

                    <div className="space-y-2">
                        <h1 className="text-2xl font-bold tracking-tight">Helix OS</h1>
                        <p className="text-muted-foreground">Secure Unified Data Operating System</p>
                    </div>

                    <form onSubmit={handleSubmit} className="w-full space-y-4">
                        <div className="space-y-2">
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    type="password"
                                    placeholder="Enter system access code…"
                                    value={password}
                                    onChange={(e) => {
                                        setPassword(e.target.value)
                                        setError(false)
                                    }}
                                    className={cn(
                                        "pl-10 h-11 bg-muted/50 transition-all",
                                        error && "border-destructive focus-visible:ring-destructive/30"
                                    )}
                                    autoFocus
                                />
                            </div>
                            {error && (
                                <p className="text-xs text-destructive font-medium animate-in slide-in-from-top-1">
                                    Access denied. Invalid security code.
                                </p>
                            )}
                        </div>

                        <Button
                            type="submit"
                            className="w-full h-11 font-medium transition-all hover:scale-[1.02]"
                            disabled={isLoading || !password}
                        >
                            {isLoading ? "Authenticating…" : (
                                <span className="flex items-center gap-2">
                                    Unlock System <ArrowRight className="h-4 w-4" />
                                </span>
                            )}
                        </Button>
                    </form>

                    <div className="pt-8 text-xs text-muted-foreground/60 space-y-4">
                        <div className="space-y-1">
                            <p>Authorized Personnel Only</p>
                            <p>Restricted Access - Level 5 Security Clearance Required</p>
                        </div>
                        
                        {process.env.NODE_ENV !== 'production' && (
                            <button 
                                type="button"
                                onClick={onUnlock}
                                className="text-[10px] font-bold uppercase tracking-widest text-primary/40 hover:text-primary transition-colors border-b border-primary/20"
                            >
                                Development Access Bypass
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
