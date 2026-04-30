"use client"

import { useState, useEffect } from "react"
import { createPortal } from "react-dom"
import { X, AlertTriangle, Calendar, AlertCircle, ArrowRight } from "lucide-react"
import { Button } from "@/components/atomic/button"
import { Badge } from "@/components/atomic/badge"
import { useFeedback } from "@/lib/hooks/use-feedback"
import { InlineStatus } from "@/components/atomic/inline-status"
import { cn } from "@/lib/utils"

import { CriticalIssue } from "@/lib/types/quality"

interface CriticalIssuesModalProps {
    isOpen: boolean
    onClose: () => void
    issues: CriticalIssue[]
}

export function CriticalIssuesModal({ isOpen, onClose, issues }: CriticalIssuesModalProps) {
    const { feedback, setLoading, setSuccess, setError } = useFeedback()
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    if (!isOpen || !mounted) return null

    return createPortal(
        <div
            className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={(e) => {
                e.stopPropagation()
                onClose()
            }}
        >
            <div
                className="relative w-full max-w-2xl rounded-lg border border-border bg-background shadow-2xl animate-in zoom-in-95 duration-200 max-h-[85vh] flex flex-col"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between border-b border-border p-4 flex-shrink-0">
                    <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
                            <AlertTriangle className="h-5 w-5" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-foreground">Critical Data Quality Issues</h3>
                            <p className="text-xs text-muted-foreground">Action required for {issues.length} active issues</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="rounded-full p-1 hover:bg-muted transition-colors">
                        <X className="h-4 w-4 text-muted-foreground" />
                    </button>
                </div>

                {/* Body */}
                <div className="p-0 overflow-y-auto flex-1">
                    <div className="divide-y divide-border">
                        {issues.map((issue) => (
                            <div key={issue.id} className="p-4 hover:bg-muted/30 transition-colors group">
                                <div className="flex items-start gap-3">
                                    <div className="mt-0.5">
                                        <CriticalityBadge level={issue.criticality} />
                                    </div>
                                    <div className="flex-1 space-y-1">
                                        <div className="font-medium text-sm text-foreground flex items-center justify-between">
                                            <span>{issue.description}</span>
                                            <Button variant="ghost" size="sm" className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => setLoading(`Opening details for ${issue.id}...`)}>
                                                <ArrowRight className="h-3 w-3" />
                                            </Button>
                                        </div>
                                        <div className="text-xs text-muted-foreground grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
                                            <div className="flex items-center gap-1.5">
                                                <Calendar className="h-3 w-3" />
                                                <span>Address by: <span className="font-medium text-foreground">{issue.addressedBy}</span></span>
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <AlertCircle className="h-3 w-3" />
                                                <span>Impact: {issue.impact}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-border bg-muted/20 flex-shrink-0 flex flex-col gap-2">
                    <InlineStatus feedback={feedback} />
                    <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={onClose}>
                        Close
                    </Button>
                    <Button className="bg-destructive hover:bg-destructive/90 text-destructive-foreground" onClick={() => {
                        setLoading("Redirecting to Jira/ServiceNow...")
                        onClose()
                    }}>
                        View All in Issue Tracker
                    </Button>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    )
}

function CriticalityBadge({ level }: { level: CriticalIssue["criticality"] }) {
    const variants = {
        Critical: "bg-destructive/10 text-destructive border-destructive/20 hover:bg-destructive/20",
        High: "bg-orange-500/10 text-orange-600 border-orange-500/20 hover:bg-orange-500/20 dark:text-orange-400",
        Medium: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20 hover:bg-yellow-500/20 dark:text-yellow-400",
    }

    return (
        <Badge variant="outline" className={cn("font-mono uppercase text-[10px] px-2 py-0.5 border", variants[level])}>
            {level}
        </Badge>
    )
}
