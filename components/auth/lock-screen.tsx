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
        <div className="w-full max-w-md animate-in fade-in zoom-in-95 duration-500">
            <div className="relative overflow-hidden rounded-[2.5rem] border border-border/50 bg-card/50 p-10 shadow-2xl backdrop-blur-xl dark:border-white/5">
                {/* Subtle top glow */}
                <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-30" />
                
                <div className="flex flex-col items-center text-center space-y-8">
                    <div className="h-20 w-20 rounded-[2rem] bg-primary/10 flex items-center justify-center ring-8 ring-primary/5 border border-primary/20">
                        <Shield className="h-10 w-10 text-primary" />
                    </div>

                    <div className="space-y-2">
                        <h1 className="text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/70">Helix OS</h1>
                        <p className="text-muted-foreground font-medium">Secure Unified Data Operating System</p>
                    </div>

                    <form onSubmit={handleSubmit} className="w-full space-y-6">
                        <div className="space-y-3">
                            <div className="relative group">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                                <Input
                                    type="password"
                                    placeholder="Enter system access code…"
                                    value={password}
                                    onChange={(e) => {
                                        setPassword(e.target.value)
                                        setError(false)
                                    }}
                                    className={cn(
                                        "pl-12 h-14 bg-muted/30 border-border/50 rounded-2xl transition-all text-lg focus:bg-muted/50",
                                        error && "border-destructive focus-visible:ring-destructive/30"
                                    )}
                                    autoFocus
                                />
                            </div>
                            {error && (
                                <p className="text-sm text-destructive font-semibold animate-in slide-in-from-top-1 px-1">
                                    Access denied. Invalid security code.
                                </p>
                            )}
                        </div>

                        <Button
                            type="submit"
                            className="w-full h-14 text-lg font-bold rounded-2xl transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-primary/20"
                            disabled={isLoading || !password}
                        >
                            {isLoading ? (
                                <div className="flex items-center gap-3">
                                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                    Authenticating…
                                </div>
                            ) : (
                                <span className="flex items-center gap-2">
                                    Unlock System <ArrowRight className="h-5 w-5" />
                                </span>
                            )}
                        </Button>
                    </form>

                    <div className="pt-4 text-[10px] text-muted-foreground/50 space-y-3 uppercase tracking-[0.1em] font-bold">
                        <div className="space-y-1">
                            <p>Authorized Personnel Only</p>
                            <p className="text-primary/40">Restricted Access - Level 5 Required</p>
                        </div>
                        
                        {(process.env.NODE_ENV !== 'production' || process.env.NEXT_PUBLIC_DEMO_MODE === 'true') && (
                            <div className="pt-4 border-t border-border/20">
                                <button 
                                    type="button"
                                    onClick={onUnlock}
                                    className={cn(
                                        "text-[10px] font-black uppercase tracking-widest transition-all px-6 py-2.5 rounded-full",
                                        process.env.NEXT_PUBLIC_DEMO_MODE === 'true' 
                                            ? "bg-primary text-white shadow-lg shadow-primary/20 hover:scale-105 active:scale-95" 
                                            : "text-primary/30 hover:text-primary hover:bg-primary/5"
                                    )}
                                >
                                    {process.env.NEXT_PUBLIC_DEMO_MODE === 'true' ? "Quick Unlock (Demo Mode)" : "Development Bypass"}
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
