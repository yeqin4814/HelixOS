"use client"

import { useState } from "react"
import { ShieldCheck, Send } from "lucide-react"
import { Button } from "@/components/atomic/button"

interface RequestIntentStepProps {
    onSubmit: (intent: string) => void
    assetTitle: string
}

export function RequestIntentStep({ onSubmit, assetTitle }: RequestIntentStepProps) {
    const [intent, setIntent] = useState("")

    return (
        <div className="flex flex-col h-full">
            <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6 p-4">
                <div className="h-16 w-16 rounded-full bg-blue-500/10 text-blue-600 flex items-center justify-center mb-2 animate-in zoom-in-50 duration-500">
                    <ShieldCheck className="h-8 w-8" />
                </div>

                <div className="space-y-2 max-w-sm">
                    <h4 className="text-xl font-heading font-semibold text-foreground">
                        Why do you need access?
                    </h4>
                    <p className="text-sm text-muted-foreground">
                        Requesting access to <span className="font-medium text-foreground">{assetTitle}</span>.
                        Please describe your intended use case.
                    </p>
                </div>

                <div className="w-full max-w-md space-y-4 pt-4">
                    <div className="relative">
                        <textarea
                            className="w-full min-h-[120px] p-4 rounded-lg border border-input bg-background/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none shadow-sm"
                            placeholder="e.g., I need this dataset to analyze clinical trial efficacy trends for the Q3 Oncology report…"
                            value={intent}
                            onChange={(e) => setIntent(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault()
                                    if (intent.trim().length > 10) onSubmit(intent)
                                }
                            }}
                            autoFocus
                        />
                        <div className="absolute bottom-3 right-3 text-xs text-muted-foreground">
                            {intent.length > 0 ? `${intent.length} chars` : 'Min 10 chars'}
                        </div>
                    </div>
                </div>
            </div>

            <div className="p-6 border-t border-border bg-muted/20 flex justify-end">
                <Button
                    onClick={() => onSubmit(intent)}
                    disabled={intent.trim().length < 10}
                    className="gap-2"
                >
                    Submit Request <Send className="h-4 w-4" />
                </Button>
            </div>
        </div>
    )
}
