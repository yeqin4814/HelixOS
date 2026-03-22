"use client"

import { useState, useEffect } from "react"
import { createPortal } from "react-dom"
import { X, Bot } from "lucide-react"

import { RequestIntentStep } from "./steps/request-intent-step"
import { RequestProcessingStep } from "./steps/request-processing-step"
import { RequestResultStep } from "./steps/request-result-step"
import { useMarketplace } from "@/components/domain/marketplace/marketplace-context"
import { useAuth } from "@/components/auth-context"
import { useRouter } from "next/navigation"
import { useGovernanceDecision } from "@/hooks/use-governance-decision"

interface AccessRequestWizardProps {
    isOpen: boolean
    onClose: () => void
    assetTitle: string
    assetId: string
}

export function AccessRequestWizard({ isOpen, onClose, assetTitle, assetId }: AccessRequestWizardProps) {
    const [step, setStep] = useState<"INTENT" | "PROCESSING" | "RESULT">("INTENT")
    const [isAnimationDone, setIsAnimationDone] = useState(false)
    const { user, role } = useAuth()
    const { addRequest, approveAsset } = useMarketplace()
    const router = useRouter()
    const mounted = typeof window !== "undefined"
    
    const { result, isDataReady, executeDecision } = useGovernanceDecision({ addRequest, approveAsset });

    const handleIntentSubmit = async (intent: string) => {
        setStep("PROCESSING")
        await executeDecision({ assetId, assetTitle, intent, user, role })
    }

    const handleAnimationComplete = () => {
        setIsAnimationDone(true)
    }

    // Effect to coordinate transitioning to RESULT step
    useEffect(() => {
        if (step === "PROCESSING" && isDataReady && isAnimationDone) {
            setStep("RESULT")
        }
    }, [step, isDataReady, isAnimationDone])

    if (!isOpen || !mounted) return null

    return createPortal(
        <div
            className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-300"
            onClick={(e) => e.stopPropagation()}
        >
            <div className="relative w-full max-w-lg rounded-2xl border border-border bg-background shadow-2xl overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-4 duration-300">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-muted/20">
                    <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <Bot className="h-5 w-5" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-sm text-foreground">Access Assistant</h3>
                            <p className="text-xs text-muted-foreground">AI-Powered Governance</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="rounded-full p-2 hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                {/* Body Content */}
                <div className="min-h-[400px]">
                    {step === "INTENT" && (
                        <RequestIntentStep
                            assetTitle={assetTitle}
                            onSubmit={handleIntentSubmit}
                        />
                    )}

                    {step === "PROCESSING" && (
                        <div className="h-[400px] flex flex-col items-center justify-center">
                            {/* We pass a callback that triggers when the visual progress bar fills */}
                            <RequestProcessingStep
                                intent="Processing…" // actual intent not needed for display
                                onComplete={handleAnimationComplete}
                            />
                        </div>
                    )}

                    {step === "RESULT" && result && (
                        <RequestResultStep
                            status={result.status}
                            reasoning={result.reasoning}
                            onClose={() => {
                                onClose()
                                if (result.status === "APPROVED") {
                                    router.refresh()
                                }
                            }}
                        />
                    )}
                </div>
            </div>
        </div>,
        document.body
    )
}
