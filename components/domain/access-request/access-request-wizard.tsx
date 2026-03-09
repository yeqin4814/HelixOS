"use client"

import { useState, useEffect } from "react"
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
    const [result, setResult] = useState<{ status: "APPROVED" | "REJECTED" | "ESCALATED"; reasoning: string[]; approvedDuration?: string } | null>(null)
    const [isDataReady, setIsDataReady] = useState(false)
    const [isAnimationDone, setIsAnimationDone] = useState(false)
    const { user, role } = useAuth()
    const { addRequest, approveAsset } = useMarketplace()
    const router = useRouter()
    const mounted = typeof window !== "undefined"

    const handleIntentSubmit = async (intent: string) => {
        setStep("PROCESSING")

        try {
            // timeout fallback wrapper
            const timeoutPromise = new Promise((_, reject) =>
                setTimeout(() => reject(new Error("GATEWAY_TIMEOUT")), 120000)
            )

            // Call Server Action or timeout
            const decision: any = await Promise.race([
                evaluateAccessRequestAction({
                    userId: user?.id || "unknown-user",
                    assetId: assetId,
                    assetName: assetTitle,
                    requesterName: user?.name || user?.email || "Unknown User",
                    planOfUse: intent,
                    userRole: mapAuthRoleToAccessRole(role)
                }),
                timeoutPromise
            ])

            const status = decision.status as "APPROVED" | "REJECTED" | "ESCALATED"
            const finalResult = {
                status,
                reasoning: decision.reasoning,
                approvedDuration: decision.approvedDuration
            }

            setResult(finalResult)
            setIsDataReady(true)

            // Update Context if normal completion
            addRequest({
                id: decision.id,
                assetId,
                assetName: assetTitle,
                requester: user?.name || user?.email || "Current User",
                status: finalResult.status,
                reasoning: finalResult.reasoning,
                justification: intent,
                timestamp: new Date().toISOString(),
                approvedDuration: finalResult.approvedDuration,
                issueId: finalResult.status === "ESCALATED" || finalResult.status === "REJECTED" ? `INC-${Math.floor(Math.random() * 1000)}` : undefined
            })

            if (status === "APPROVED") {
                approveAsset(assetId)
            }
        } catch (error) {
            console.error("Access Request Failed:", error)
            const isTimeout = error instanceof Error && error.message === "GATEWAY_TIMEOUT"

            const errorResult = {
                status: "ESCALATED" as const,
                reasoning: isTimeout
                    ? ["Agent Gateway Timeout: Request complexity exceeded processing window.", "Automatic escalation to Human Review initiated for safety."]
                    : ["System Analysis Error: Unable to complete governance audit.", error instanceof Error ? error.message : "Internal Socket Error"],
                approvedDuration: "0 days"
            }
            setResult(errorResult)
            setIsDataReady(true)
        }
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
