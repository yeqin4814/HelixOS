"use client"

import { createPortal } from "react-dom"
import { X, Bot } from "lucide-react"
import { RequestResultStep } from "./access-request/steps/request-result-step"

import { RequestStatus } from "./marketplace/marketplace-context"

interface RequestDetailsModalProps {
    isOpen: boolean
    onClose: () => void
    assetTitle: string
    status: RequestStatus
    reasoning: string[]
    justification?: string
    timestamp?: string
    approvedDuration?: string
}

export function RequestDetailsModal({ isOpen, onClose, assetTitle, status, reasoning, justification, timestamp, approvedDuration }: RequestDetailsModalProps) {
    if (!isOpen) return null

    return createPortal(
        <div
            className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-300"
            onClick={onClose}
        >
            <div
                className="relative w-full max-w-lg rounded-2xl border border-border bg-background shadow-2xl overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-4 duration-300"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-muted/20">
                    <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <Bot className="h-5 w-5" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-sm text-foreground">Access Details</h3>
                            <p className="text-xs text-muted-foreground">{assetTitle}</p>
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
                    <RequestResultStep
                        status={status}
                        reasoning={reasoning}
                        justification={justification}
                        timestamp={timestamp}
                        approvedDuration={approvedDuration}
                        onClose={onClose}
                    />
                </div>
            </div>
        </div>,
        document.body
    )
}
