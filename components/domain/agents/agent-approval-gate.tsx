"use client"

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ShieldCheck, AlertTriangle, X, Check, Ban, Edit3, Clock, Shield } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { GovernanceDecision, TraceStep } from '@/lib/agents/agent-middleware'

interface AgentApprovalGateProps {
    isOpen: boolean
    onClose: () => void
    governance: GovernanceDecision
    traces: TraceStep[]
    onApprove: () => void
    onReject: (reason?: string) => void
    onModify?: () => void
    agentName: string
}

const RISK_COLORS: Record<string, { bg: string; text: string; border: string; icon: string }> = {
    low: { bg: 'bg-emerald-500/10', text: 'text-emerald-600', border: 'border-emerald-500/20', icon: 'text-emerald-500' },
    medium: { bg: 'bg-amber-500/10', text: 'text-amber-600', border: 'border-amber-500/20', icon: 'text-amber-500' },
    high: { bg: 'bg-orange-500/10', text: 'text-orange-600', border: 'border-orange-500/20', icon: 'text-orange-500' },
    critical: { bg: 'bg-red-500/10', text: 'text-red-600', border: 'border-red-500/20', icon: 'text-red-500' },
}

export function AgentApprovalGate({
    isOpen,
    onClose,
    governance,
    traces,
    onApprove,
    onReject,
    onModify,
    agentName,
}: AgentApprovalGateProps) {
    const [isProcessing, setIsProcessing] = useState(false)
    const riskStyle = RISK_COLORS[governance.riskLevel] || RISK_COLORS.medium

    const handleApprove = async () => {
        setIsProcessing(true)
        onApprove()
        setTimeout(() => {
            setIsProcessing(false)
            onClose()
        }, 800)
    }

    const handleReject = () => {
        onReject('Rejected by governance reviewer')
        onClose()
    }

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/60 backdrop-blur-sm overscroll-contain"
                    onClick={onClose}
                >
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        className="relative w-full max-w-lg mx-4 rounded-2xl border border-border bg-background/95 backdrop-blur-xl shadow-2xl overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between p-5 border-b border-border">
                            <div className="flex items-center gap-3">
                                <div className={cn("p-2 rounded-xl", riskStyle.bg, riskStyle.border, "border")}>
                                    <Shield className={cn("h-5 w-5", riskStyle.icon)} />
                                </div>
                                <div>
                                    <h3 className="text-sm font-bold text-foreground">Governance Gate</h3>
                                    <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">
                                        {agentName} · Approval Required
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-1.5 rounded-lg hover:bg-muted transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary/20"
                                aria-label="Close governance gate"
                            >
                                <X className="h-4 w-4 text-muted-foreground" />
                            </button>
                        </div>

                        {/* Risk Badge */}
                        <div className="px-5 pt-4">
                            <div className={cn(
                                "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border",
                                riskStyle.bg, riskStyle.text, riskStyle.border
                            )}>
                                <AlertTriangle className="h-3 w-3" />
                                {governance.riskLevel} Risk
                            </div>
                        </div>

                        {/* Action Description */}
                        <div className="px-5 py-4 space-y-3">
                            <div>
                                <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Proposed Action</label>
                                <p className="text-sm text-foreground mt-1 font-medium">{governance.action}</p>
                            </div>

                            <div>
                                <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Rationale</label>
                                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{governance.rationale}</p>
                            </div>

                            {governance.affectedResources.length > 0 && (
                                <div>
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Affected Resources</label>
                                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                                        {governance.affectedResources.map((res, i) => (
                                            <span
                                                key={i}
                                                className="px-2 py-0.5 rounded-md bg-muted text-[10px] font-mono text-muted-foreground border border-border"
                                            >
                                                {res}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Reasoning Trace (collapsed) */}
                        {traces.length > 0 && (
                            <div className="px-5 pb-3">
                                <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2 block">Agent Reasoning Trail</label>
                                <div className="space-y-1.5 max-h-32 overflow-y-auto">
                                    {traces.map((trace) => (
                                        <div key={trace.id} className="flex items-center gap-2 text-[10px]">
                                            <div className={cn(
                                                "h-1.5 w-1.5 rounded-full flex-shrink-0",
                                                trace.status === 'completed' ? 'bg-emerald-500' :
                                                    trace.status === 'running' ? 'bg-blue-500 animate-pulse' :
                                                        trace.status === 'failed' ? 'bg-red-500' :
                                                            trace.status === 'approval_required' ? 'bg-amber-500 animate-pulse' :
                                                                'bg-muted-foreground'
                                            )} />
                                            <span className="text-muted-foreground font-medium">{trace.message}</span>
                                            {trace.duration && (
                                                <span className="text-muted-foreground/50 font-mono ml-auto">{trace.duration}</span>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Actions */}
                        <div className="flex items-center justify-end gap-2 p-5 border-t border-border bg-muted/30">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={handleReject}
                                className="text-destructive hover:bg-destructive/10 gap-1.5"
                            >
                                <Ban className="h-3.5 w-3.5" />
                                Reject
                            </Button>
                            {onModify && (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={onModify}
                                    className="gap-1.5"
                                >
                                    <Edit3 className="h-3.5 w-3.5" />
                                    Modify
                                </Button>
                            )}
                            <Button
                                size="sm"
                                onClick={handleApprove}
                                disabled={isProcessing}
                                className="gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white"
                            >
                                {isProcessing ? (
                                    <Clock className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                    <Check className="h-3.5 w-3.5" />
                                )}
                                {isProcessing ? 'Approving…' : 'Approve'}
                            </Button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}
