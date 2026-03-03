"use client"

import { useState } from "react"
import { createPortal } from "react-dom"
import { X, Bot } from "lucide-react"

import { RequestIntentStep } from "./steps/request-intent-step"
import { RequestProcessingStep } from "./steps/request-processing-step"
import { RequestResultStep } from "./steps/request-result-step"
import { evaluateAccessRequestAction } from "@/lib/actions/access-actions"
import { useMarketplace } from "@/components/domain/marketplace/marketplace-context"
import { useAuth } from "@/components/auth-context"
import { useRouter } from "next/navigation"
import { mapAuthRoleToAccessRole } from "@/lib/domain/access/user-role"

interface AccessRequestWizardProps {
    isOpen: boolean
    onClose: () => void
    assetTitle: string
    assetId: string
}

export function AccessRequestWizard({ isOpen, onClose, assetTitle, assetId }: AccessRequestWizardProps) {
    const [step, setStep] = useState<"INTENT" | "PROCESSING" | "RESULT">("INTENT")
    const [result, setResult] = useState<{ status: "APPROVED" | "REJECTED" | "ESCALATED"; reasoning: string[] } | null>(null)
    const { user, role } = useAuth()
    const { addRequest, approveAsset } = useMarketplace()
    const router = useRouter()
    const mounted = typeof window !== "undefined"

    const handleIntentSubmit = async (intent: string) => {
        setStep("PROCESSING")

        try {
            // Call Server Action
            const decision = await evaluateAccessRequestAction({
                userId: user?.id || "unknown-user",
                assetId: assetId,
                assetName: assetTitle, // Pass the actual asset name
                requesterName: user?.name || user?.email || "Unknown User",
                planOfUse: intent,
                userRole: mapAuthRoleToAccessRole(role)
            })

            // Simulate a slight delay for the "Processing" animation to finish if it's too fast
            // In reality, the step component handles the animation timing, but we'll wait for the "onComplete" callback
            // tracking state here
            const status = decision.status as "APPROVED" | "REJECTED" | "ESCALATED"
            const finalResult = {
                status,
                reasoning: decision.reasoning,
                approvedDuration: decision.approvedDuration
            }

            // We'll store this to show in the next step
            setResult(finalResult)

            // Update Context State with the REAL ID from the server
            addRequest({
                id: decision.id, // Use the server-generated ID
                assetId,
                assetName: assetTitle,
                requester: user?.name || user?.email || "Current User",
                status: finalResult.status,
                reasoning: finalResult.reasoning,
                justification: intent, // Persist user's original input
                timestamp: new Date().toISOString(),
                approvedDuration: finalResult.approvedDuration,
                issueId: finalResult.status === "ESCALATED" || finalResult.status === "REJECTED" ? `INC-${Math.floor(Math.random() * 1000)}` : undefined
            })

            if (status === "APPROVED") {
                approveAsset(assetId)
            }
        } catch (error) {
            console.error(error)
            // Optionally, revert step or show an error state
            setStep("INTENT") // Fallback
            // Ideally we should show an error message. 
            // For now, let's force the result to be ESCALATED with the error details so the user sees something.
            const errorResult = {
                status: "ESCALATED" as const,
                reasoning: ["System Error: execution failed.", error instanceof Error ? error.message : "Unknown Network Error"],
                approvedDuration: "0 days"
            }
            setResult(errorResult)
            setStep("RESULT")
        }
    }

    const handleAnimationComplete = () => {
        setStep("RESULT")
    }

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
