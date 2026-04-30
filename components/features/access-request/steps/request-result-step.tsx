"use client"

import { Button } from "@/components/atomic/button"
import { CheckCircle2, XCircle, ShieldAlert, ArrowRight, Clock } from "lucide-react"

import { RequestStatus } from "../../marketplace/marketplace-context"

// ... imports

interface RequestResultStepProps {
    status: RequestStatus
    reasoning: string[]
    justification?: string
    timestamp?: string
    approvedDuration?: string
    onClose: () => void
}

export function RequestResultStep({ status, reasoning, justification, timestamp, approvedDuration, onClose }: RequestResultStepProps) {
    const config = {
        APPROVED: {
            icon: CheckCircle2,
            color: "text-emerald-600",
            bg: "bg-emerald-50 dark:bg-emerald-900/20",
            border: "border-emerald-200 dark:border-emerald-800",
            title: "Access Granted",
            desc: "Your request meets all policy requirements. Access has been provisioned.",
            btn: "Open Asset"
        },
        REJECTED: {
            icon: XCircle,
            color: "text-red-600",
            bg: "bg-red-50 dark:bg-red-900/20",
            border: "border-red-200 dark:border-red-800",
            title: "Request Rejected",
            desc: "Your request conflicts with the data contract restrictions.",
            btn: "Close"
        },
        ESCALATED: {
            icon: ShieldAlert,
            color: "text-amber-600",
            bg: "bg-amber-50 dark:bg-amber-900/20",
            border: "border-amber-200 dark:border-amber-800",
            title: "Escalated for Review",
            desc: "This request requires manual approval from a Data Steward.",
            btn: "Track Request"
        },
        PENDING: {
            icon: ShieldAlert,
            color: "text-amber-600",
            bg: "bg-amber-50 dark:bg-amber-900/20",
            border: "border-amber-200 dark:border-amber-800",
            title: "Request Pending",
            desc: "Your request is currently under review.",
            btn: "Track Request"
        }
    }[status]

    if (!config) return null

    const Icon = config.icon

    // Calculate Expiration
    let expirationDate = null
    if (status === "APPROVED" && timestamp) {
        const startDate = new Date(timestamp)
        // Default to 90 days if format unknown, or parse duration
        // Assuming duration is like "90 days", "30 days" etc.
        const days = approvedDuration ? parseInt(approvedDuration) : 90
        startDate.setDate(startDate.getDate() + (isNaN(days) ? 90 : days))
        expirationDate = startDate.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })
    }

    return (
        <div className="flex flex-col h-full animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-6">

                <div className={`h-20 w-20 rounded-full ${config.bg} ${config.color} flex items-center justify-center border-2 ${config.border} shadow-sm animate-in zoom-in-75 duration-300`}>
                    <Icon className="h-10 w-10" />
                </div>

                <div className="space-y-2">
                    <h2 className={`text-xl font-bold ${config.color}`}>{config.title}</h2>
                    <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                        {config.desc}
                    </p>
                    {expirationDate && (
                        <div className="inline-block bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-300 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border border-emerald-200 dark:border-emerald-800 mt-2">
                            Expires: {expirationDate}
                        </div>
                    )}
                </div>

                <div className="w-full max-w-md space-y-3">
                    {/* Extension Instruction - Only show if approved and small */}
                    {status === "APPROVED" && (
                        <div className="bg-blue-50/50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800 rounded-lg p-3 text-left flex gap-2 text-xs">
                            <Clock className="h-4 w-4 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                            <p className="text-blue-800 dark:text-blue-400 font-medium">
                                Access expires in {approvedDuration || "90 days"}. Submit renewal 7 days prior.
                            </p>
                        </div>
                    )}

                    {justification && (
                        <div className="bg-muted/10 border border-border rounded-lg p-3 text-left">
                            <p className="text-xs text-muted-foreground italic line-clamp-2">
                                "{justification}"
                            </p>
                        </div>
                    )}

                    <div className="bg-muted/10 border border-border rounded-lg p-3 text-left space-y-1.5">
                        <ul className="space-y-1">
                            {reasoning.map((r, i) => (
                                <li key={i} className="text-[13px] flex gap-2 items-start text-foreground/80 font-medium leading-relaxed">
                                    <span className={`${config.color} mt-2 h-1 w-1 rounded-full flex-shrink-0`} />
                                    {r}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>

            <div className="p-4 border-t border-border bg-muted/10 flex justify-center">
                <Button
                    onClick={onClose}
                    size="lg"
                    className="w-full max-w-sm rounded-lg shadow-sm"
                >
                    {config.btn} {status === 'APPROVED' && <ArrowRight className="ml-2 h-4 w-4" />}
                </Button>
            </div>
        </div>
    )
}
