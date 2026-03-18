"use client"

import { 
    History, 
    ChevronRight, 
    ArrowRightLeft, 
    Calendar, 
    User, 
    FileCheck, 
    ShieldCheck, 
    Clock, 
    MoreVertical, 
    Filter,
    Download,
    Eye,
    Zap,
    AlertCircle
} from "lucide-react"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

const VERSIONS = [
    {
        id: "v-4.2",
        status: "Draft",
        date: "2026-03-17",
        author: "Dr. Clara Aris",
        changes: "Refined exclusion criteria for cardiovascular comorbidities based on Nexus-7 sweep.",
        type: "Minor",
        compliance: "98% CDISC Match",
        approval: "Pending Principal Investigator",
        color: "amber",
        isCurrent: true
    },
    {
        id: "v-4.1",
        status: "Active",
        date: "2026-03-12",
        author: "Clinivisa AI",
        changes: "Baseline correction for titration schedules. Integrated pharmacokinetic simulation results.",
        type: "Major",
        compliance: "100% CDISC Compliant",
        approval: "Approved by FDA Agent",
        color: "emerald",
        isCurrent: false
    },
    {
        id: "v-4.0",
        status: "Archived",
        date: "2026-02-28",
        author: "Protocol Engine v3",
        changes: "Initial layout for Phase III label expansion study.",
        type: "Major",
        compliance: "Validated",
        approval: "Internal Review Complete",
        color: "slate",
        isCurrent: false
    },
    {
        id: "v-3.9",
        status: "Archived",
        date: "2026-02-15",
        author: "System Migration",
        changes: "Legacy import from historical EDC.",
        type: "Migration",
        compliance: "N/A",
        approval: "Auto-ingested",
        color: "slate",
        isCurrent: false
    }
]

export default function ProtocolsHistoryPage() {
    return (
        <div className="p-8 space-y-12 max-w-7xl mx-auto min-h-screen">
            {/* Header */}
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-8 border-b border-slate-200 dark:border-white/10">
                <div className="space-y-4">
                    <div className="flex items-center gap-3">
                        <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-500 shadow-sm">
                            <History className="w-8 h-8" />
                        </div>
                        <div className="space-y-1 text-left">
                            <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white uppercase tracking-tighter">Protocol <span className="text-indigo-500">History</span></h1>
                            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Immutable audit trail and version control for PX-349 Clinical Framework.</p>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <button className="flex items-center gap-2 px-6 py-3 rounded-2xl border border-slate-200 dark:border-white/10 text-xs font-black uppercase tracking-widest text-slate-400 hover:text-indigo-500 transition-all">
                        <Filter className="w-4 h-4" /> FILTERS
                    </button>
                    <button className="flex items-center gap-2 px-8 py-3 rounded-2xl bg-indigo-600 text-white font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-500/20 hover:scale-[1.03] transition-all ring-4 ring-indigo-500/10">
                        <ArrowRightLeft className="w-4 h-4" /> COMPARE VERSIONS
                    </button>
                </div>
            </div>

            {/* Timeline View */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
                <div className="lg:col-span-3 space-y-4">
                    <div className="flex items-center justify-between px-4">
                        <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Version Lineage</h2>
                        <div className="flex items-center gap-4 text-[10px] font-black text-slate-400">
                            <div className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" /> 1 DRAFT</div>
                            <div className="flex items-center gap-2 opacity-60"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> 1 ACTIVE</div>
                        </div>
                    </div>

                    <div className="space-y-6 relative">
                        {/* Timeline Connector Line */}
                        <div className="absolute left-10 top-0 bottom-0 w-0.5 bg-slate-100 dark:bg-white/5" />

                        {VERSIONS.map((v, idx) => (
                            <motion.div 
                                key={v.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: idx * 0.1 }}
                                className="relative group cursor-pointer"
                            >
                                <div className={cn(
                                    "p-8 ml-20 rounded-[40px] border border-slate-200 dark:border-white/10 transition-all duration-500",
                                    "bg-white dark:bg-slate-900/50 hover:shadow-2xl hover:shadow-indigo-500/5 hover:-translate-y-1 shadow-sm",
                                    v.isCurrent && "ring-2 ring-indigo-500/50 border-indigo-500/30"
                                )}>
                                    {/* Version Dot */}
                                    <div className={cn(
                                        "absolute -left-[54px] top-1/2 -translate-y-1/2 w-8 h-8 rounded-full border-4 border-white dark:border-slate-950 z-10 transition-transform group-hover:scale-125 duration-300",
                                        v.color === "emerald" ? "bg-emerald-500" : v.color === "amber" ? "bg-amber-500" : "bg-slate-300 dark:bg-slate-700"
                                    )} />

                                    <div className="flex flex-col md:flex-row justify-between gap-6">
                                        <div className="space-y-4 text-left">
                                            <div className="flex items-center gap-4">
                                                <span className="text-2xl font-black text-slate-900 dark:text-white leading-none tracking-tighter uppercase">{v.id}</span>
                                                <span className={cn(
                                                    "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest",
                                                    v.color === "emerald" ? "bg-emerald-500/10 text-emerald-500 shadow-sm shadow-emerald-500/20" : 
                                                    v.color === "amber" ? "bg-amber-500/10 text-amber-500 shadow-sm shadow-amber-500/20" : 
                                                    "bg-slate-100 dark:bg-white/5 text-slate-400"
                                                )}>
                                                    {v.status}
                                                </span>
                                                <span className="text-[10px] font-black text-indigo-500/60 uppercase tracking-widest">{v.type} UPDATE</span>
                                            </div>
                                            <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed font-medium max-w-2xl italic">
                                                “{v.changes}”
                                            </p>
                                            <div className="flex flex-wrap items-center gap-6 pt-2">
                                                <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                                    <User className="w-3 h-3 text-indigo-400" /> {v.author}
                                                </div>
                                                <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                                    <Calendar className="w-3 h-3 text-indigo-400" /> {v.date}
                                                </div>
                                                <div className="flex items-center gap-2 text-[10px] font-black text-emerald-500 uppercase tracking-widest">
                                                    <ShieldCheck className="w-3 h-3" /> {v.compliance}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex flex-col justify-end items-end gap-3 text-right">
                                            <div className="flex items-center gap-2">
                                                <button className="p-3 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-400 hover:text-indigo-500 hover:scale-110 transition-all">
                                                    <Eye className="w-4 h-4" />
                                                </button>
                                                <button className="p-3 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-400 hover:text-indigo-500 hover:scale-110 transition-all">
                                                    <Download className="w-4 h-4" />
                                                </button>
                                                <button className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-500 border border-indigo-500/20 hover:scale-110 transition-all shadow-lg shadow-indigo-500/10">
                                                    <Zap className="w-4 h-4 fill-current" />
                                                </button>
                                            </div>
                                            <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest opacity-40">
                                                ID: {Math.random().toString(36).substring(7).toUpperCase()}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* Info Center Sidebar */}
                <div className="space-y-8">
                    {/* Governance Summary */}
                    <div className="p-8 rounded-[40px] bg-slate-900 border border-slate-200 dark:border-white/10 space-y-8 relative overflow-hidden group">
                        <div className="relative z-10 space-y-6 text-left">
                            <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                                <FileCheck className="w-4 h-4 text-emerald-500" />
                                Policy Compliance
                            </h3>
                            <div className="p-6 rounded-3xl bg-black/40 border border-white/5 space-y-6">
                                <div className="space-y-2">
                                    <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-slate-500">
                                        <span>PX-349 Status</span>
                                        <span className="text-emerald-500">Locked</span>
                                    </div>
                                    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                                        <div className="h-full bg-emerald-500 rounded-full w-full shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    {[
                                        { label: "Stability", val: "99.2%" },
                                        { label: "Approval Latency", val: "12m" },
                                    ].map(item => (
                                        <div key={item.label} className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest text-slate-400/60 pb-3 border-b border-white/5 last:border-0 last:pb-0">
                                            <span>{item.label}</span>
                                            <span className="text-white">{item.val}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <button className="w-full py-4 rounded-3xl bg-indigo-600 text-white font-black text-[10px] uppercase tracking-widest shadow-xl shadow-indigo-900/40 hover:scale-105 transition-all active:scale-95">
                                RE-VALIDATE CURRENT
                            </button>
                        </div>
                        <Clock className="absolute -bottom-8 -right-8 w-40 h-40 text-white/5 transition-transform duration-700 group-hover:rotate-12 group-hover:scale-110" />
                    </div>

                    {/* Active Reviewers */}
                    <div className="p-8 rounded-[40px] border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/40 space-y-6 shadow-sm">
                        <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                            <Zap className="w-4 h-4 text-indigo-500" />
                            Review Stack
                        </h3>
                        <div className="space-y-4">
                            {[
                                { name: "FDA AI Agent", role: "Regulatory", status: "Approved" },
                                { name: "Safety Hub", role: "Adverse Events", status: "Pending" },
                                { name: "Ethics Cloud", role: "Bioethics", status: "Queued" },
                            ].map(rev => (
                                <div key={rev.name} className="flex items-center justify-between group">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-center font-black text-[10px] text-slate-400 group-hover:text-indigo-500 transition-colors">
                                            {rev.name[0]}
                                        </div>
                                        <div className="space-y-0.5 text-left">
                                            <div className="text-[10px] font-black text-slate-900 dark:text-white uppercase tracking-tight">{rev.name}</div>
                                            <div className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{rev.role}</div>
                                        </div>
                                    </div>
                                    <div className={cn(
                                        "text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest",
                                        rev.status === "Approved" ? "text-emerald-500 bg-emerald-500/10" : "text-slate-400 bg-slate-100 dark:bg-white/5"
                                    )}>
                                        {rev.status}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Audit Summary */}
                    <div className="p-8 rounded-[40px] bg-gradient-to-br from-indigo-500 to-indigo-700 text-white shadow-2xl shadow-indigo-500/20 space-y-4 relative group">
                        <div className="relative z-10 space-y-2 text-left">
                            <h4 className="text-xl font-black italic tracking-tight">Audit <span className="opacity-40 font-medium">Locked</span></h4>
                            <p className="text-[10px] text-white/70 font-medium italic leading-relaxed">Cross-referenced version hashes with Ethereum Mainnet for immutable integrity.</p>
                        </div>
                        <AlertCircle className="absolute top-0 right-0 p-4 opacity-10 group-hover:rotate-45 transition-transform" />
                    </div>
                </div>
            </div>
        </div>
    )
}
