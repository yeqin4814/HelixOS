"use client"

import React, { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
    Code2,
    ShieldCheck,
    Database,
    Zap,
    Search,
    ChevronRight,
    ChevronLeft,
    CheckCircle2,
    AlertCircle,
    Terminal,
    Fingerprint,
    Play,
    History,
    RefreshCw,
    Loader2
} from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { TechnicalRule } from "@/lib/domain/policies/mock-codified"
import { useCodifiedPolicy } from "@/lib/hooks/use-codified-policy"
import { useToast } from "@/components/ui/toast"

export default function CodifiedPolicyPage() {
    const {
        selectedRule,
        filteredRules,
        setSelectedRuleId,
        searchQuery,
        setSearchQuery,
        isValidating,
        isExecutingAll,
        handleRevalidate,
        handleExecuteAll,
        showAuditTrail
    } = useCodifiedPolicy()

    return (
        <div className="px-8 py-4 space-y-4 h-full flex flex-col animate-in fade-in duration-700 overflow-hidden">
            {/* Control Bar (Aligned with Repository Page) */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-2 border-b border-border/50 shrink-0">
                <div className="flex items-center gap-3">
                    <Link href="/policies" className="p-1.5 rounded-md hover:bg-accent transition-colors text-muted-foreground hover:text-foreground">
                        <ChevronLeft className="h-5 w-5" />
                    </Link>
                    <div className="h-8 w-px bg-border/50 mx-1" />
                    <Code2 className="h-5 w-5 text-primary" />
                    <div>
                        <h2 className="text-sm font-bold uppercase tracking-widest text-foreground">Policy as Code (PaC)</h2>
                        <p className="text-[10px] text-muted-foreground font-mono">
                            Technical mapping console for Life Sciences enforcement.
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        onClick={showAuditTrail}
                        className="h-9 px-4 rounded-md border border-border bg-card text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 hover:bg-accent transition-all active:scale-95 shadow-sm"
                    >
                        <History className="h-3.5 w-3.5" />
                        Audit Trail
                    </button>
                    <button
                        onClick={handleExecuteAll}
                        disabled={isExecutingAll}
                        className="h-9 px-4 rounded-md bg-primary text-primary-foreground text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 shadow-sm hover:bg-primary/90 transition-all active:scale-95 disabled:opacity-50"
                    >
                        {isExecutingAll ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
                        Execute All Rules
                    </button>
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden rounded-2xl border border-border bg-card/10 backdrop-blur-md">
                {/* Left Sidebar: Rules List (Optimized Width) */}
                <div className="w-64 border-r border-border/50 flex flex-col bg-card/20 shrink-0 hidden lg:flex">
                    <div className="p-4 border-b border-border/50">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                            <input
                                type="text"
                                placeholder="Filter technical rules…"
                                className="w-full bg-slate-950 border border-border rounded-lg py-2 pl-9 pr-4 text-xs font-medium focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-[10px] placeholder:uppercase placeholder:tracking-widest"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="flex-1 overflow-y-auto no-scrollbar p-2 space-y-1">
                        {filteredRules.map((rule: TechnicalRule) => (
                            <button
                                key={rule.id}
                                onClick={() => setSelectedRuleId(rule.id)}
                                className={cn(
                                    "w-full flex flex-col items-start gap-1 p-3 rounded-xl transition-all border text-left",
                                    selectedRule.id === rule.id
                                        ? "bg-primary/10 border-primary/30 ring-1 ring-primary/20 shadow-[0_0_15px_rgba(59,130,246,0.1)]"
                                        : "hover:bg-accent/50 border-transparent text-muted-foreground hover:text-foreground"
                                )}
                            >
                                <div className="flex items-center justify-between w-full">
                                    <span className="text-[9px] font-mono text-primary/70">{rule.policyId}</span>
                                    <div className={cn(
                                        "h-1.5 w-1.5 rounded-full",
                                        rule.status === "Compliant" ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-yellow-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]"
                                    )} />
                                </div>
                                <span className="text-xs font-bold truncate w-full">{rule.title}</span>
                                <span className="text-[9px] opacity-70 uppercase tracking-widest">{rule.platform} · {rule.language}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Main Content: Split View Mapping Console */}
                <div className="flex-1 flex flex-col overflow-hidden min-w-0">
                    {/* Integrated Details Bar */}
                    <div className="h-14 border-b border-border/50 px-6 flex items-center justify-between bg-muted/20 shrink-0">
                        <div className="flex items-center gap-6">
                            <div className="flex items-center gap-2">
                                <Fingerprint className="h-4 w-4 text-primary/70" />
                                <span className="text-[10px] font-bold uppercase tracking-widest text-foreground">{selectedRule.id} Mapping</span>
                            </div>
                            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 hidden md:flex">
                                <div className={cn("h-1.5 w-1.5 rounded-full bg-emerald-500", !isValidating && "shadow-[0_0_8px_rgba(16,185,129,0.5)] animate-pulse")} />
                                <span className="text-[9px] font-bold text-emerald-500 uppercase tracking-widest">
                                    {isValidating ? "Validating..." : "Live Sync"}
                                </span>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={handleRevalidate}
                                disabled={isValidating}
                                className="h-8 px-4 rounded-lg bg-primary text-primary-foreground text-[10px] font-bold uppercase tracking-widest hover:bg-primary/90 transition-all active:scale-95 shadow-md flex items-center gap-2 disabled:opacity-50"
                            >
                                {isValidating ? <Loader2 className="h-3 w-3 animate-spin" /> : <RefreshCw className="h-3 w-3" />}
                                Re-Validate Rule
                            </button>
                        </div>
                    </div>

                    <div className="flex-1 flex overflow-hidden">
                        {/* Technical Context Pane */}
                        <div className="w-64 border-r border-border/50 flex flex-col overflow-y-auto no-scrollbar p-6 space-y-8 bg-slate-950/20 shrink-0 hidden xl:flex">
                            {/* Mandate Snippet */}
                            <section className="space-y-3">
                                <h3 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground border-b border-border/50 pb-2">Business Mandate</h3>
                                <div className="p-4 rounded-xl border border-border bg-card/30 backdrop-blur-sm relative overflow-hidden group shadow-inner">
                                    <p className="text-[11px] italic leading-relaxed text-muted-foreground/80">
                                        &ldquo;{selectedRule.mandateSnippet}&rdquo;
                                    </p>
                                </div>
                            </section>

                            {/* Data Collectors (Life Sci Context) */}
                            <section className="space-y-3">
                                <h3 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground border-b border-border/50 pb-2">Technical Data Sources</h3>
                                <div className="space-y-2">
                                    {selectedRule.dataSources.map((source: any, idx: number) => (
                                        <div key={idx} className="flex flex-col gap-1 p-3 rounded-xl border border-border bg-card/50 hover:bg-primary/5 hover:border-primary/20 transition-all cursor-default group">
                                            <div className="flex items-center justify-between">
                                                <span className="text-[11px] font-bold text-foreground group-hover:text-primary transition-colors">{source.name}</span>
                                                <span className="text-[9px] font-mono text-muted-foreground bg-muted px-1 rounded uppercase">{source.type}</span>
                                            </div>
                                            <span className="text-[9px] text-muted-foreground font-mono">SCHEMA: {source.schema}</span>
                                        </div>
                                    ))}
                                </div>
                            </section>

                            {/* Automation Logic */}
                            <section className="space-y-3 mt-auto">
                                <h3 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground border-b border-border/50 pb-2">Codification Info</h3>
                                <div className="space-y-2 text-[10px] font-mono">
                                    <div className="flex py-1 justify-between border-b border-border/30">
                                        <span className="text-muted-foreground">PLATFORM</span>
                                        <span className="text-primary font-bold">{selectedRule.platform}</span>
                                    </div>
                                    <div className="flex py-1 justify-between border-b border-border/30">
                                        <span className="text-muted-foreground">RUNTIME</span>
                                        <span className="text-foreground">{selectedRule.language}</span>
                                    </div>
                                </div>
                            </section>
                        </div>

                        {/* Codified Logic Pane (Mission Control Editor) */}
                        <div className="flex-1 flex flex-col bg-slate-950 overflow-hidden relative">
                            <div className="flex-1 overflow-auto no-scrollbar p-8 font-mono text-sm">
                                <pre className="text-emerald-400/90 selection:bg-emerald-500/20 leading-relaxed whitespace-pre-wrap break-all pl-12">
                                    <code>{selectedRule.code}</code>
                                </pre>

                                {/* Line numbers gutter decorative */}
                                <div className="absolute left-0 top-0 bottom-0 w-12 border-r border-border/30 bg-card/5 select-none flex flex-col items-center pt-8 text-[9px] text-muted-foreground/20 font-mono">
                                    {Array.from({ length: 30 }).map((_, i) => (
                                        <span key={i} className="h-[21px]">{i + 1}</span>
                                    ))}
                                </div>
                            </div>

                            {/* Decision Relay (High-Density Terminal) */}
                            <div className="h-44 border-t border-border bg-slate-950/90 backdrop-blur-md p-6 flex flex-col gap-4 shadow-[0_-8px_32px_rgba(0,0,0,0.5)]">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Terminal className="h-4 w-4 text-primary" />
                                        <h3 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Enforcement Decision Relay</h3>
                                    </div>
                                    <span className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">
                                        LAST RUN: {new Date(selectedRule.lastRun).toLocaleString()}
                                    </span>
                                </div>
                                <div className="flex-1 rounded-xl border border-border/50 bg-slate-950 p-4 font-mono text-xs flex items-center justify-center relative overflow-hidden ring-1 ring-inset ring-white/5 shadow-inner">
                                    <AnimatePresence mode="wait">
                                        {isValidating ? (
                                            <motion.div
                                                key="validating"
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                exit={{ opacity: 0 }}
                                                className="flex flex-col items-center gap-2 text-primary"
                                            >
                                                <Loader2 className="h-6 w-6 animate-spin" />
                                                <span className="font-bold tracking-[0.2em] uppercase text-[10px] animate-pulse">Running Technical Validation...</span>
                                            </motion.div>
                                        ) : selectedRule.status === "Compliant" ? (
                                            <motion.div
                                                key="compliant"
                                                initial={{ opacity: 0, scale: 0.95 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                className="flex flex-col items-center gap-2 text-emerald-500"
                                            >
                                                <CheckCircle2 className="h-6 w-6" />
                                                <span className="font-bold tracking-[0.2em] uppercase text-[10px] animate-pulse">Decision: Compliant</span>
                                            </motion.div>
                                        ) : (
                                            <motion.div
                                                key="drift"
                                                initial={{ opacity: 0, scale: 0.95 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                className="flex flex-col items-center gap-2 text-yellow-500"
                                            >
                                                <AlertCircle className="h-6 w-6" />
                                                <span className="font-bold tracking-[0.2em] uppercase text-[10px] animate-pulse">Decision: Policy Drift Detected</span>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                    {/* Scanline effect */}
                                    <div className="absolute inset-x-0 h-px bg-primary/20 top-0 animate-beam opacity-50" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
