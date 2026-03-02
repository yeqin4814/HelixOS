"use client"

import React, { useState } from 'react';
import {
    Users,
    Target,
    TrendingUp,
    ShieldAlert,
    ArrowUpRight,
    ExternalLink,
    MessageSquare,
    BarChart3,
    Clock,
    CheckCircle2,
    AlertCircle,
    Sparkles,
    X,
    Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { PartnershipRadar } from './partnership-radar';

const vendors = [
    {
        id: 'nor-01',
        name: 'National Oncology Registry',
        assets: 12,
        sla: 98.4,
        status: 'Optimal',
        score: 82,
        capabilities: ['NLP', 'Tokenization', 'EHR'],
        ecosystem: ['Datavant', 'Snowflake', 'OMOP-Global'],
        radar: [
            { subject: 'Leadership', A: 90, fullMark: 100 },
            { subject: 'Business Match', A: 85, fullMark: 100 },
            { subject: 'Investment', A: 75, fullMark: 100 },
            { subject: 'Openness', A: 78, fullMark: 100 },
        ]
    },
    {
        id: 'tru-02',
        name: 'Truveta Health Cluster',
        assets: 45,
        sla: 99.1,
        status: 'Growing',
        score: 74,
        capabilities: ['Multimodal', 'Imaging', 'NLP'],
        ecosystem: ['AWS-Health', 'LexisNexis'],
        radar: [
            { subject: 'Leadership', A: 70, fullMark: 100 },
            { subject: 'Business Match', A: 95, fullMark: 100 },
            { subject: 'Investment', A: 60, fullMark: 100 },
            { subject: 'Openness', A: 70, fullMark: 100 },
        ]
    },
    {
        id: 'ehr-03',
        name: 'EHR-Link Networks',
        assets: 8,
        sla: 88.5,
        status: 'At-Risk',
        score: 52,
        capabilities: ['Standard-SQL'],
        ecosystem: ['Direct-Connect'],
        radar: [
            { subject: 'Leadership', A: 45, fullMark: 100 },
            { subject: 'Business Match', A: 60, fullMark: 100 },
            { subject: 'Investment', A: 55, fullMark: 100 },
            { subject: 'Openness', A: 48, fullMark: 100 },
        ]
    }
];

const taNeeds = [
    { ta: 'Oncology', need: 'Longitudinal EHR w/ Biomarkers', capability: 'NLP', priority: 'Critical' },
    { ta: 'Immunology', need: 'Multimodal Imaging + Labs', capability: 'Multimodal', priority: 'High' },
    { ta: 'R&D Governance', need: 'Common Tokenization Bridge', capability: 'Tokenization', priority: 'Strategic' }
];

export function PartnershipHub() {
    const [selectedVendor, setSelectedVendor] = useState(vendors[0]);
    const [isActing, setIsActing] = useState(false);
    const [actionResult, setActionResult] = useState<any>(null);
    const [actionType, setActionType] = useState<string>('');

    const handleAIAction = async (type: "EVALUATE" | "REMEDIATE" | "OUTREACH" | "SENTIMENT", label: string) => {
        setIsActing(true);
        setActionType(label);
        try {
            const { initiatePartnershipAction } = await import('@/lib/actions/partnership-actions');
            const res = await initiatePartnershipAction(selectedVendor.id, selectedVendor.name, type);
            setActionResult(res);
        } catch (e) {
            setActionResult({ error: 'Failed to process AI task.' });
        } finally {
            setIsActing(false);
        }
    };

    return (
        <div className="space-y-8 pb-12">
            {/* Executive Summary Cards */}
            <div className="grid grid-cols-4 gap-6">
                <div className="p-6 rounded-3xl border border-border bg-card shadow-sm">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
                            <Users className="h-5 w-5 text-primary" />
                        </div>
                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Active Partners</h4>
                    </div>
                    <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-heading font-bold">14</span>
                        <span className="text-[10px] font-bold text-emerald-500 flex items-center gap-0.5"><TrendingUp className="h-3 w-3" /> +2 Q1</span>
                    </div>
                </div>

                <div className="p-6 rounded-3xl border border-border bg-card shadow-sm">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="h-10 w-10 rounded-xl bg-orange-500/10 flex items-center justify-center border border-orange-500/20">
                            <Target className="h-5 w-5 text-orange-500" />
                        </div>
                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Assets Under License</h4>
                    </div>
                    <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-heading font-bold">142</span>
                        <span className="text-[10px] font-bold text-muted-foreground">65.2 TB Volume</span>
                    </div>
                </div>

                <div className="p-6 rounded-3xl border border-border bg-card shadow-sm">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="h-10 w-10 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                            <BarChart3 className="h-5 w-5 text-emerald-500" />
                        </div>
                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Avg. SLA Health</h4>
                    </div>
                    <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-heading font-bold">96.8%</span>
                        <span className="text-[10px] font-bold text-emerald-500">Above Target</span>
                    </div>
                </div>

                <div className="p-6 rounded-3xl border border-border bg-card shadow-sm ring-2 ring-red-500/20">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="h-10 w-10 rounded-xl bg-red-500/10 flex items-center justify-center border border-red-500/20">
                            <ShieldAlert className="h-5 w-5 text-red-500" />
                        </div>
                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">At-Risk Contracts</h4>
                    </div>
                    <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-heading font-bold">2</span>
                        <button className="text-[10px] font-bold text-red-500 underline hover:text-red-400 focus-visible:ring-1 focus-visible:ring-red-500 rounded outline-none transition-colors">View Action Plan</button>
                    </div>
                </div>
            </div>

            {/* Main Grid: Performance Board on Left + Strategic Insights on Right */}
            <div className="grid grid-cols-12 gap-8 items-start">

                {/* Left: Vendor Board - Main focus area */}
                <div className="col-span-8 space-y-4">
                    <div className="flex items-center justify-between mb-4 px-2">
                        <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground/80">Partnership Performance Board</h3>
                        <div className="flex items-center gap-2">
                            <button className="px-3 py-1.5 rounded-lg border border-border bg-background text-[10px] font-bold uppercase tracking-widest hover:bg-accent transition-all">Export Report</button>
                            <button className="px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-[10px] font-bold uppercase tracking-widest shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all">Add New Vendor</button>
                        </div>
                    </div>

                    <div className="space-y-3">
                        {vendors.map((vendor) => (
                            <motion.div
                                key={vendor.id}
                                layoutId={vendor.id}
                                onClick={() => setSelectedVendor(vendor)}
                                className={`p-5 rounded-2xl border transition-all cursor-pointer group ${selectedVendor.id === vendor.id ? 'border-primary bg-primary/5 shadow-md' : 'border-border bg-card hover:border-border/80 hover:bg-muted/30'}`}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className={`h-12 w-12 rounded-xl flex items-center justify-center border ${vendor.status === 'At-Risk' ? 'bg-red-500/10 border-red-500/20 text-red-500' : 'bg-muted border-border text-muted-foreground'}`}>
                                            {vendor.status === 'At-Risk' ? <AlertCircle className="h-6 w-6" /> : <CheckCircle2 className="h-6 w-6" />}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                                <h4 className="text-sm font-bold">{vendor.name}</h4>
                                                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${vendor.status === 'At-Risk' ? 'bg-red-500/10 border-red-500/20 text-red-500' :
                                                    vendor.status === 'Optimal' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' :
                                                        'bg-blue-500/10 border-blue-500/20 text-blue-500'
                                                    }`}>
                                                    {vendor.status.toUpperCase()}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-4 text-[10px] text-muted-foreground mb-2">
                                                <span className="flex items-center gap-1 font-variant-numeric-tabular-nums"><ExternalLink className="h-3 w-3" /> {vendor.assets} Assets</span>
                                                <span className="flex items-center gap-1 font-variant-numeric-tabular-nums"><Clock className="h-3 w-3" /> {vendor.sla.toFixed(1)}% SLA</span>
                                            </div>
                                            <div className="flex flex-wrap gap-1">
                                                {vendor.capabilities?.map((cap) => (
                                                    <span key={cap} className="text-[8px] font-bold bg-muted px-1.5 py-0.5 rounded border border-border text-muted-foreground uppercase">{cap}</span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-8">
                                        <div className="text-right">
                                            <p className="text-[10px] text-muted-foreground uppercase font-bold mb-1">Partnership Score</p>
                                            <p className={`text-xl font-heading font-bold font-variant-numeric-tabular-nums ${vendor.score < 60 ? 'text-red-500' : 'text-foreground'}`}>{vendor.score}</p>
                                        </div>
                                        <div className="h-10 w-10 rounded-full border border-border flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-all" aria-label={`View details for ${vendor.name}`}>
                                            <ArrowUpRight className="h-5 w-5" />
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    {/* Agentic Insight Panel - Now attached to the list */}
                    <div className="mt-6 p-6 rounded-2xl bg-slate-900 text-slate-100 shadow-xl overflow-hidden relative border border-slate-800">
                        <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12 scale-150 pointer-events-none">
                            <MessageSquare className="h-24 w-24" />
                        </div>
                        <div className="relative z-10">
                            <div className="flex items-center gap-2 mb-4">
                                <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Agentic Partnership Advisory</span>
                            </div>
                            <p className="text-sm leading-relaxed mb-4 text-slate-100 italic">
                                &quot;EHR-Link Networks shows significant degradation in **Leadership Support**. I recommend initiating a partnership review and exploring potential **Datavant-compatible** alternatives.&quot;
                            </p>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => handleAIAction("EVALUATE", "Initiate Review")}
                                    className="h-9 px-5 rounded-lg bg-primary text-primary-foreground text-[10px] font-bold uppercase tracking-widest hover:bg-primary/90 transition-all font-heading"
                                >
                                    Initiate Review (Human-in-Loop)
                                </button>
                                <button
                                    onClick={() => handleAIAction("SENTIMENT", "Sentiment Scan")}
                                    className="h-9 px-5 rounded-lg bg-slate-800 text-slate-300 text-[10px] font-bold uppercase tracking-widest hover:bg-slate-700 transition-all font-heading"
                                >
                                    Run Sentiment Scan
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right: Strategic Multi-Panel (Tightened) */}
                <div className="col-span-4 space-y-4">
                    {/* Readiness Radar - Moved to Top of right panel as requested */}
                    <div className="p-2 rounded-3xl border border-border bg-card shadow-sm">
                        <PartnershipRadar data={selectedVendor.radar} vendorName={selectedVendor.name} />
                    </div>

                    {/* TA Data Needs Panel - Tightened spacing */}
                    <div className="p-5 rounded-3xl border border-border bg-card shadow-sm space-y-4">
                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">TA Alignment Gaps</h4>
                        <div className="space-y-4">
                            {taNeeds.map((item, i) => (
                                <div key={i} className="group flex items-start gap-4">
                                    <div className={`mt-1 h-1.5 w-1.5 rounded-full flex-shrink-0 ${item.priority === 'Critical' ? 'bg-red-500' : 'bg-primary'}`} />
                                    <div className="space-y-0.5">
                                        <div className="flex items-center gap-2">
                                            <span className="text-[11px] font-bold">{item.ta}</span>
                                        </div>
                                        <p className="text-[9px] text-muted-foreground italic leading-snug">{item.need}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Vendor Ecosystem Insight - Tightened */}
                    <div className="p-5 rounded-3xl border border-border bg-slate-900 text-slate-100 shadow-xl overflow-hidden">
                        <div className="flex items-center justify-between mb-3">
                            <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Reach & Ecosystem</h4>
                            <span className="text-[9px] font-bold text-emerald-500 px-1.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 uppercase">Synergy High</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                            {selectedVendor.ecosystem?.map((partner) => (
                                <span key={partner} className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-[9px] font-bold text-slate-300 flex items-center gap-1">
                                    <ArrowUpRight className="h-2.5 w-2.5 text-primary" />
                                    {partner}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* NEW: Outreach & Engagement Panel */}
                    <div className="p-5 rounded-3xl border border-border bg-card shadow-sm space-y-4">
                        <div className="flex items-center justify-between">
                            <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Outreach & Engagement</h4>
                            <Sparkles className="h-3 w-3 text-primary" />
                        </div>
                        <button
                            onClick={() => handleAIAction("OUTREACH", "Consolidate Outreach")}
                            className="flex items-center justify-between p-3 rounded-xl border border-border hover:bg-muted transition-all text-left"
                        >
                            <div className="space-y-0.5">
                                <p className="text-[11px] font-bold">Consolidate Outreach</p>
                                <p className="text-[9px] text-muted-foreground">Draft email based on gaps</p>
                            </div>
                            <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
                        </button>
                        <button
                            onClick={() => handleAIAction("REMEDIATE", "Workshop Agenda")}
                            className="flex items-center justify-between p-3 rounded-xl border border-border hover:bg-muted transition-all text-left"
                        >
                            <div className="space-y-0.5">
                                <p className="text-[11px] font-bold">Workshop Agenda</p>
                                <p className="text-[9px] text-muted-foreground">Remediation tracks</p>
                            </div>
                            <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
                        </button>
                    </div>
                </div>
            </div>

            {/* AI Action Modal */}
            <AnimatePresence>
                {(isActing || actionResult) && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="bg-card w-full max-w-2xl rounded-2xl border border-border shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
                        >
                            <div className="p-4 border-b border-border flex items-center justify-between bg-muted/30">
                                <div className="flex items-center gap-2">
                                    <Sparkles className="w-5 h-5 text-primary" />
                                    <h3 className="font-bold text-sm tracking-wide text-foreground">{actionType}</h3>
                                </div>
                                {!isActing && (
                                    <button onClick={() => setActionResult(null)} className="p-1 rounded-md hover:bg-muted text-muted-foreground transition-colors">
                                        <X className="w-5 h-5" />
                                    </button>
                                )}
                            </div>

                            <div className="p-6 overflow-y-auto flex-1 dark:bg-slate-900 bg-slate-50">
                                {isActing ? (
                                    <div className="flex flex-col items-center justify-center py-12 space-y-4">
                                        <div className="relative">
                                            <Loader2 className="w-10 h-10 text-primary animate-spin" />
                                            <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full" />
                                        </div>
                                        <p className="text-sm font-medium text-muted-foreground animate-pulse">
                                            Orchestrating agentic task for {selectedVendor.name}...
                                        </p>
                                    </div>
                                ) : actionResult?.error ? (
                                    <div className="flex flex-col items-center justify-center py-8 text-red-500">
                                        <AlertCircle className="w-10 h-10 mb-4" />
                                        <p className="font-medium text-sm">{actionResult.error}</p>
                                    </div>
                                ) : (
                                    <div className="space-y-6">
                                        <div className="prose prose-sm dark:prose-invert max-w-none text-foreground whitespace-pre-wrap leading-relaxed">
                                            {actionResult?.message || "Task completed successfully."}
                                        </div>
                                        {actionResult?.state && (
                                            <div className="bg-slate-950 rounded-xl p-4 border border-slate-800 text-xs overflow-x-auto shadow-inner">
                                                <div className="text-[10px] font-bold text-slate-500 mb-2 uppercase tracking-widest">Execution Trace & State</div>
                                                <pre className="text-emerald-400/90 font-mono mt-2">{JSON.stringify(actionResult.state, null, 2)}</pre>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            {!isActing && (
                                <div className="p-4 border-t border-border flex justify-end bg-muted/30">
                                    <button
                                        onClick={() => setActionResult(null)}
                                        className="h-9 px-6 rounded-lg bg-primary text-primary-foreground text-[11px] font-bold uppercase tracking-widest hover:bg-primary/90 transition-all font-heading shadow-md shadow-primary/20"
                                    >
                                        Acknowledge
                                    </button>
                                </div>
                            )}
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
