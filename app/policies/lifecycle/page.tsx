"use client"

import React from "react"
import { motion } from "framer-motion"
import {
    Clock,
    Filter,
    Plus,
    MoreHorizontal,
    FileText,
    AlertCircle,
    CheckCircle2,
    ArrowRight,
    ChevronLeft
} from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"

// Mock Data for Lifecycle Board
const LIFECYCLE_STAGES = [
    { id: "draft", name: "Drafting", color: "bg-slate-500" },
    { id: "review", name: "In Review", color: "bg-yellow-500" },
    { id: "published", name: "Published", color: "bg-emerald-500" },
    { id: "archived", name: "Archived", color: "bg-muted" }
]

const MOCK_POLICIES = [
    { id: "POL-005", title: "Generative AI Acceptable Use", owner: "Risk Team", stage: "draft", updated: "2h ago", priority: "High" },
    { id: "POL-006", title: "Third-Party Data Sharing", owner: "Legal", stage: "draft", updated: "1d ago", priority: "Medium" },
    { id: "POL-004", title: "Clinical Trial Anonymization", owner: "R&D", stage: "review", updated: "4h ago", priority: "Critical" },
    { id: "POL-001", title: "PII Masking Enforcement", owner: "Data Gov", stage: "published", updated: "1w ago", priority: "High" },
    { id: "POL-002", title: "Data Retention Standards", owner: "Compliance", stage: "published", updated: "2w ago", priority: "Medium" },
    { id: "POL-003", title: "Legacy System Access", owner: "IT Ops", stage: "archived", updated: "6m ago", priority: "Low" }
]

export default function LifecyclePage() {
    return (
        <div className="px-8 py-4 space-y-4 h-full flex flex-col animate-in fade-in duration-700 overflow-hidden">
            {/* Control Bar (Standardized) */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-2 border-b border-border/50 shrink-0">
                <div className="flex items-center gap-3">
                    <Link href="/policies" className="p-1.5 rounded-md hover:bg-accent transition-colors text-muted-foreground hover:text-foreground">
                        <ChevronLeft className="h-5 w-5" />
                    </Link>
                    <div className="h-8 w-px bg-border/50 mx-1" />
                    <Clock className="h-5 w-5 text-primary" />
                    <div>
                        <h2 className="text-sm font-bold uppercase tracking-widest text-foreground">Lifecycle Review</h2>
                        <p className="text-[10px] text-muted-foreground font-mono">
                            Manage policy content workflow and approvals.
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button className="h-9 px-4 rounded-md border border-border bg-card text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 hover:bg-accent transition-all active:scale-95 shadow-sm">
                        <Filter className="h-3.5 w-3.5" />
                        Filter View
                    </button>
                    <button className="h-9 px-4 rounded-md bg-primary text-primary-foreground text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 shadow-sm hover:bg-primary/90 transition-all active:scale-95">
                        <Plus className="h-3.5 w-3.5" />
                        New Draft
                    </button>
                </div>
            </div>

            {/* Kanban Board - Fixed width constraint */}
            <div className="flex-1 overflow-auto min-h-0">
                <div className="grid grid-cols-4 gap-4 h-full min-h-[500px]">
                    {LIFECYCLE_STAGES.map(stage => {
                        const stagePolicies = MOCK_POLICIES.filter(p => p.stage === stage.id)

                        return (
                            <div key={stage.id} className="flex flex-col bg-card/20 rounded-lg border border-border/50 backdrop-blur-sm min-w-0 overflow-hidden">
                                {/* Column Header */}
                                <div className="p-3 border-b border-border/50 flex items-center justify-between bg-card/50 backdrop-blur-md rounded-t-xl shrink-0">
                                    <div className="flex items-center gap-2 min-w-0">
                                        <div className={cn("h-2 w-2 rounded-full shrink-0", stage.color)} />
                                        <span className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground truncate">{stage.name}</span>
                                        <span className="px-1.5 py-0.5 rounded bg-muted text-[9px] font-mono text-foreground font-bold shrink-0">{stagePolicies.length}</span>
                                    </div>
                                    <button className="text-muted-foreground hover:text-foreground shrink-0">
                                        <MoreHorizontal className="h-4 w-4" />
                                    </button>
                                </div>

                                {/* Cards */}
                                <div className="p-3 space-y-3 flex-1 overflow-y-auto custom-scrollbar">
                                    {stagePolicies.map(policy => (
                                        <motion.div
                                            key={policy.id}
                                            layoutId={policy.id}
                                            className="p-4 rounded-lg border border-border bg-card shadow-sm hover:shadow-md hover:border-primary/30 transition-all cursor-pointer group relative overflow-hidden"
                                        >
                                            <div className="flex items-start justify-between mb-2">
                                                <span className="text-[9px] font-mono text-muted-foreground bg-muted/50 px-1.5 rounded">{policy.id}</span>
                                                {policy.priority === 'Critical' && (
                                                    <AlertCircle className="h-3.5 w-3.5 text-destructive animate-pulse" />
                                                )}
                                            </div>

                                            <h3 className="text-xs font-bold text-foreground mb-1 group-hover:text-primary transition-colors truncate">{policy.title}</h3>

                                            <div className="flex items-center justify-between text-[10px] text-muted-foreground mt-3 pt-3 border-t border-border/30">
                                                <span className="flex items-center gap-1.5 truncate">
                                                    <div className="h-4 w-4 rounded-full bg-primary/10 flex items-center justify-center text-[8px] font-bold text-primary shrink-0">
                                                        {policy.owner.charAt(0)}
                                                    </div>
                                                    <span className="truncate">{policy.owner}</span>
                                                </span>
                                                <span className="shrink-0">{policy.updated}</span>
                                            </div>

                                            {/* Hover Action */}
                                            <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[1px]">
                                                <button className="h-7 px-3 rounded bg-primary text-primary-foreground text-[9px] font-bold uppercase tracking-widest flex items-center gap-1 shadow-sm transform scale-95 group-hover:scale-100 transition-transform">
                                                    View
                                                    <ArrowRight className="h-3 w-3" />
                                                </button>
                                            </div>
                                        </motion.div>
                                    ))}

                                    {/* Empty State / Dropzone visual */}
                                    <div className="h-20 rounded-lg border border-dashed border-border/30 flex items-center justify-center shrink-0">
                                        <span className="text-[10px] text-muted-foreground/30 uppercase tracking-widest">Drop to Move</span>
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}
