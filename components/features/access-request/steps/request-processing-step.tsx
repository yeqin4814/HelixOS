"use client"

import { Bot } from "lucide-react"
import { useEffect, useState } from "react"
import { Progress } from "@/components/atomic/progress"

interface RequestProcessingStepProps {
    intent: string
    onComplete: () => void
}

export function RequestProcessingStep({ intent, onComplete }: RequestProcessingStepProps) {
    const [progress, setProgress] = useState(0)

    useEffect(() => {
        const timer = setInterval(() => {
            setProgress((oldProgress) => {
                const diff = Math.random() * 20
                if (oldProgress + diff >= 100) {
                    clearInterval(timer)
                    // Wait a moment at 100% before completing
                    setTimeout(onComplete, 300)
                    return 100
                }
                return oldProgress + diff
            })
        }, 80)
        return () => clearInterval(timer)
    }, [onComplete])

    return (
        <div className="flex flex-col h-full items-center justify-center p-8 space-y-8 animate-in fade-in duration-500">
            <div className="relative">
                <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center animate-pulse">
                    <Bot className="h-10 w-10 text-primary" />
                </div>
                <div className="absolute -inset-1 rounded-full border-2 border-primary/20 animate-[spin_3s_linear_infinite]" />
            </div>

            <div className="space-y-4 text-center max-w-sm w-full">
                <h3 className="text-lg font-semibold">Analyzing Request...</h3>
                <p className="text-sm text-muted-foreground animate-pulse">
                    Checking policy compliance for: <span className="italic">"{intent.slice(0, 30)}..."</span>
                </p>
                <Progress value={progress} className="h-2" />

                <div className="text-xs text-muted-foreground flex justify-between px-1">
                    <span>Verifying Identity</span>
                    <span>Checking Data Contract</span>
                    <span>Assessing Risk</span>
                </div>
            </div>
        </div>
    )
}
