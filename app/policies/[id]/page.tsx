"use client"

import React from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { motion } from "framer-motion"
import {
    ChevronLeft,
    ShieldCheck,
    History,
    User,
    Calendar,
    CheckCircle2,
    Code2,
    FileText,
    ArrowRight,
    Clock,
    ShieldAlert
} from "lucide-react"
import { cn } from "@/lib/utils"
import { MOCK_POLICY_DETAIL, MOCK_TIMELINE_EVENTS } from "@/lib/domain/policies/mock-detail"
import { MOCK_OUT_OF_SYNC_POLICY } from "@/lib/domain/policies/mock-out-of-sync"

export default function PolicyDetailPage() {
    const params = useParams()
    const id = params.id as string
    const policy = id === "POL-004" ? MOCK_OUT_OF_SYNC_POLICY : MOCK_POLICY_DETAIL

    return (
        <div className="flex flex-col h-full bg-background animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Control Bar (Standardized) */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-2 border-b border-border/50 shrink-0 px-6 bg-card/10 backdrop-blur-sm">
                <div className="flex items-center gap-3">
                    <Link href="/policies" className="p-1.5 rounded-md hover:bg-accent transition-colors text-muted-foreground hover:text-foreground">
                        <ChevronLeft className="h-5 w-5" />
                    </Link>
                    <div className="h-8 w-px bg-border/50 mx-1" />
                    <FileText className="h-5 w-5 text-primary" />
                    <div>
                        <h2 className="text-sm font-bold uppercase tracking-widest text-foreground">Policy Detail</h2>
                        <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-mono">
                            <span>{policy.id}</span>
                            <span className="text-border">|</span>
                            <span>v{policy.version}</span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-bold text-emerald-500 uppercase tracking-widest">
                        <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                        {policy.status}
                    </div>
                    <div className="h-6 w-px bg-border/50" />
                    <Link
                        href="/policies/codified"
                        className="h-9 px-4 rounded-md bg-slate-900 border border-primary/20 text-primary-foreground text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 hover:bg-slate-800 transition-all active:scale-95 shadow-sm"
                    >
                        <Code2 className="h-3.5 w-3.5" />
                        View As Code
                    </Link>
                </div>
            </div>

            {/* Compliance Alert Banner */}
            {policy.rules?.some(r => r.syncStatus !== "Synced") && (
                <div className="mx-8 mt-6 p-4 rounded-xl border border-destructive/30 bg-destructive/10 flex items-center justify-between gap-4 animate-in zoom-in-95 duration-500">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-destructive/20 flex items-center justify-center text-destructive">
                            <ShieldAlert className="h-6 w-6" />
                        </div>
                        <div>
                            <h4 className="text-sm font-bold text-destructive uppercase tracking-widest">Compliance Remediation Required</h4>
                            <p className="text-xs text-muted-foreground">Technical enforcement rules have drifted from the policy mandate. Snowflake environment is currently out of sync.</p>
                        </div>
                    </div>
                    <Link
                        href="/command-center"
                        className="h-9 px-4 rounded-lg bg-destructive text-destructive-foreground text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 hover:bg-destructive/90 transition-all shadow-lg shadow-destructive/20"
                    >
                        Investigate in Command Center
                        <ArrowRight className="h-3 w-3" />
                    </Link>
                </div>
            )}

            <div className="flex-1 p-8 grid grid-cols-1 lg:grid-cols-3 gap-8 overflow-y-auto custom-scrollbar">
                {/* Left Column: Context & Metadata */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="space-y-4">
                        <h1 className="text-4xl font-heading font-bold tracking-tight text-foreground">
                            {policy.title}
                        </h1>
                        <p className="text-lg text-muted-foreground leading-relaxed">
                            {policy.description}
                        </p>
                    </div>

                    {/* Quick Stats */}
                    <div className="grid grid-cols-3 gap-4">
                        <div className="p-4 rounded-xl border border-border bg-card/50">
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2">Version</p>
                            <div className="flex items-center gap-2">
                                <History className="h-4 w-4 text-primary" />
                                <p className="text-sm font-bold">{policy.version}</p>
                            </div>
                        </div>
                        <div className="p-4 rounded-xl border border-border bg-card/50">
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2">Owner</p>
                            <div className="flex items-center gap-2">
                                <User className="h-4 w-4 text-primary" />
                                <p className="text-sm font-bold truncate">{policy.owner}</p>
                            </div>
                        </div>
                        <div className="p-4 rounded-xl border border-border bg-card/50">
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2">Last Reviewed</p>
                            <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4 text-primary" />
                                <p className="text-sm font-bold">{new Date(policy.lastReviewedAt).toLocaleDateString()}</p>
                            </div>
                        </div>
                    </div>

                    {/* Policy Content */}
                    <div className="p-8 rounded-2xl border border-border bg-card/30 backdrop-blur-sm shadow-inner prose prose-invert max-w-none">
                        <div className="text-sm leading-relaxed text-muted-foreground space-y-4 whitespace-pre-wrap">
                            {policy.content.split('\n\n').map((para, i) => (
                                <p key={i}>{para}</p>
                            ))}
                        </div>
                    </div>

                    {/* Codified Logic (Policy as Code) */}
                    {policy.rules && policy.rules.length > 0 && (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between border-b border-border/50 pb-2">
                                <h3 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Technical Enforcement</h3>
                                <div className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-500 uppercase tracking-widest">
                                    <CheckCircle2 className="h-3 w-3" />
                                    Synchronized
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4">
                                {policy.rules.map((rule, idx) => (
                                    <div key={idx} className="group relative rounded-xl border border-border bg-slate-950 overflow-hidden">
                                        <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-muted/30">
                                            <div className="flex items-center gap-2">
                                                <span className="text-[10px] font-bold text-primary uppercase tracking-widest">{rule.platform}</span>
                                                <span className="text-[10px] font-mono text-muted-foreground lowercase">.{rule.language}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <div className={cn(
                                                    "h-1.5 w-1.5 rounded-full shadow-[0_0_8px]",
                                                    rule.syncStatus === "Synced" ? "bg-emerald-500 shadow-emerald-500/50" : "bg-yellow-500 shadow-yellow-500/50"
                                                )} />
                                                <span className="text-[10px] font-semibold text-muted-foreground uppercase">{rule.syncStatus}</span>
                                            </div>
                                        </div>
                                        <div className="p-4 font-mono text-[11px] text-emerald-400 overflow-x-auto custom-scrollbar whitespace-pre bg-transparent selection:bg-primary selection:text-primary-foreground">
                                            <code>{rule.code}</code>
                                        </div>

                                        {/* Action Overlay */}
                                        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button className="h-6 px-2 rounded bg-primary text-primary-foreground text-[10px] font-bold uppercase transition-transform active:scale-95">
                                                Clone Snippet
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Column: Lifecycle & Workflow */}
                <div className="space-y-6">
                    {/* Lifecycle Timeline */}
                    <div className="p-6 rounded-2xl border border-border bg-card shadow-sm">
                        <h3 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-6 border-b border-border/50 pb-2">Lifecycle Timeline</h3>

                        <div className="relative space-y-6 before:absolute before:inset-0 before:ml-4 before:-translate-x-px before:h-full before:w-0.5 before:bg-gradient-to-b before:from-primary/50 before:via-border before:to-transparent">
                            {MOCK_TIMELINE_EVENTS.map((event, idx) => (
                                <div key={event.id} className="relative flex items-center gap-6 group">
                                    <div className={cn(
                                        "h-8 w-8 rounded-full border-4 border-background flex items-center justify-center shrink-0 z-10 transition-colors shadow-sm",
                                        idx === MOCK_TIMELINE_EVENTS.length - 1 ? "bg-primary text-primary-foreground scale-110" : "bg-muted text-muted-foreground group-hover:bg-primary/20"
                                    )}>
                                        <CheckCircle2 className="h-4 w-4" />
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-[10px] font-mono text-muted-foreground">
                                            {new Date(event.timestamp).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                                        </span>
                                        <span className="text-xs font-bold text-foreground">{event.type}</span>
                                        <span className="text-[10px] text-muted-foreground leading-tight mt-1">{event.description}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Workflow Actions */}
                    <div className="p-6 rounded-2xl border border-border bg-card shadow-sm ring-1 ring-primary/5">
                        <h3 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-4 border-b border-border/50 pb-2">Governance Workflow</h3>

                        <div className="space-y-4">
                            <div className="flex flex-col gap-1">
                                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30 border border-border">
                                    <div className="flex items-center gap-2">
                                        <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                                        <span className="text-xs font-bold">{policy.status}</span>
                                    </div>
                                    <span className="text-[10px] font-mono text-muted-foreground">v{policy.version}</span>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-2">
                                <button className="w-full h-9 rounded-lg bg-primary text-primary-foreground text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-primary/90 transition-all hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed">
                                    Submit Review
                                </button>
                                <button className="w-full h-9 rounded-lg border border-border bg-background text-foreground text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-accent transition-all active:scale-95">
                                    Version Bump
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Approvers List */}
                    <div className="p-6 rounded-2xl border border-border bg-card">
                        <h3 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-4 border-b border-border/50 pb-2">Sign-off Authority</h3>
                        <div className="grid grid-cols-1 gap-2">
                            {policy.approvers.map((approver) => (
                                <div key={approver} className="flex items-center gap-3 p-2 rounded-lg bg-muted/50 border border-border/50 text-[10px] font-medium">
                                    <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                    {approver}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Codification Action */}
                    <div className="p-6 rounded-2xl bg-slate-900 border border-primary/20 text-primary-foreground shadow-2xl shadow-primary/5">
                        <div className="flex items-center gap-2 mb-3">
                            <Code2 className="h-4 w-4 text-primary" />
                            <h3 className="text-[10px] font-bold uppercase tracking-widest text-primary">Technical Sync</h3>
                        </div>
                        <p className="text-[10px] text-muted-foreground leading-relaxed mb-4">
                            Review enforced logic across platforms.
                        </p>
                        <button className="w-full h-9 rounded-lg bg-primary text-primary-foreground text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-primary/90 transition-all active:scale-95 shadow-md">
                            View Logic
                            <ArrowRight className="h-3 w-3" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}
