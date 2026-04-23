"use client"

import { useState } from "react"
import {
    FileText,
    Download,
    ShieldCheck,
    CheckCircle2,
    AlertCircle,
    ExternalLink,
    Search,
    MessageSquare,
    ChevronRight,
    Loader2,
    Lock,
    Printer,
    Share2,
    FileCheck,
    Hash,
    Fingerprint
} from "lucide-react"
import { Button } from "@/components/atomic/button"
import { cn } from "@/lib/utils"
import { motion, AnimatePresence } from "framer-motion"
import { CSRDraft, ReportSection } from "@/packages/core/agents/src/reporting-agent"
import { StakeholderType } from "@/lib/evidence-center/types"

interface ReportingHubProps {
    report: CSRDraft
    onDownload: () => void
    stakeholderMode?: StakeholderType
    config?: any
}

/**
 * ReportingHub: Refactored for the 'Executive Desk' aesthetic.
 * Framed white paper canvas within a dark, institutional command structure.
 */
export function ReportingHub({ 
    report, 
    onDownload,
    stakeholderMode = 'general',
    config = { objectiveTitle: 'General Research' }
}: ReportingHubProps) {
    const [activeSection, setActiveSection] = useState<string>(report?.sections?.[0]?.id || "")
    const [isExporting, setIsExporting] = useState(false)

    const handleExport = async () => {
        setIsExporting(true)
        await new Promise(resolve => setTimeout(resolve, 2000))
        setIsExporting(false)
        onDownload()
    }

    return (
        <div className="flex h-full bg-background overflow-hidden rounded-[32px] border border-border shadow-2xl relative">
            {/* Sidebar: Navigation & Checklist - Dark 'Immutable' Aesthetic */}
            <div className="w-64 border-r border-border bg-muted/50 backdrop-blur-xl flex flex-col p-6 space-y-6 overflow-y-auto relative z-10 transition-colors">
                <div className="space-y-4">
                    <div className="flex items-center gap-2 mb-2">
                        <FileText className="h-4 w-4 text-primary" />
                        <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-white/40">Report Matrix</h3>
                    </div>
                    <div className="space-y-1.5">
                        {report.sections.map((section) => (
                            <button
                                key={section.id}
                                onClick={() => setActiveSection(section.id)}
                                className={cn(
                                    "w-full flex items-center justify-between p-3 rounded-xl transition-all text-left group border",
                                    activeSection === section.id
                                        ? "bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-900 dark:text-white shadow-xl dark:shadow-[0_0_20px_rgba(255,255,255,0.05)]"
                                        : "bg-transparent border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white/80 hover:bg-slate-100 dark:hover:bg-white/[0.02]"
                                )}
                            >
                                <span className={cn(
                                    "text-xs font-bold truncate pr-2 tracking-tight",
                                    activeSection === section.id ? "text-foreground" : "text-muted-foreground"
                                )}>{section.title}</span>
                                {section.status === "reviewed" ? (
                                    <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                                ) : (
                                    <motion.div
                                        animate={{ opacity: [1, 0.5, 1], scale: [1, 1.1, 1] }}
                                        transition={{ repeat: Infinity, duration: 2 }}
                                        className="h-1.5 w-1.5 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]"
                                    />
                                )}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="space-y-4 pt-6 border-t border-slate-200 dark:border-white/5">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-white/40">Verification Bundle</h3>
                    <div className="space-y-4">
                        <ChecklistItem label="TARGET 2025 Checklist" status="complete" />
                        <ChecklistItem label="Reconciliation Certificate" status="complete" />
                        <ChecklistItem label="Audit Log Hash" status="complete" />
                        <ChecklistItem label="PICO Methodology Doc" status="complete" />
                        <ChecklistItem label="Adverse Event Narrative" status="pending" />
                    </div>
                </div>

                <div className="mt-auto pt-6 border-t border-slate-200 dark:border-white/5">
                    <div className="p-4 rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/5 space-y-3 shadow-inner overflow-hidden relative group">
                        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-50" />
                        <div className="relative z-10">
                            <div className="flex items-center justify-between font-black text-[10px] uppercase tracking-widest text-muted-foreground mb-2">
                                <span>Regulatory Score</span>
                                <span className="text-foreground">{report.complianceScore}%</span>
                            </div>
                            <div className="h-1.5 w-full bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${report.complianceScore}%` }}
                                    className="h-full bg-primary shadow-[0_0_10px_rgba(59,130,246,0.3)]"
                                />
                            </div>
                            <p className="text-[9px] text-slate-500/80 leading-relaxed italic mt-3 flex items-center gap-2">
                                <ShieldCheck className="h-3 w-3 text-emerald-600 dark:text-success/60" />
                                High alignment with RWE Guidance.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content: 'Executive Desk' Wrapper */}
            <div className="flex-1 flex flex-col min-w-0 bg-slate-50 dark:bg-[#030712] relative transition-colors">
                {/* Fixed Toolbar - Command Grade */}
                <div className="h-16 border-b border-slate-200 dark:border-white/5 flex items-center justify-between px-8 bg-white/80 dark:bg-[#0D0E15]/80 backdrop-blur-md sticky top-0 z-20">
                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-3">
                            <div className="h-4 w-4 text-emerald-600 dark:text-success">
                                <FileCheck className="h-full w-full" />
                            </div>
                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-900 dark:text-white">Drafting <span className="text-primary italic">Terminal</span></span>
                        </div>
                        <div className="h-6 w-px bg-slate-200 dark:bg-white/10" />
                        <div className="flex items-center gap-2">
                            <Hash className="h-3 w-3 text-muted-foreground" />
                            <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">FORMAT: FDA-ICH-E3</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-all">
                            <Printer className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-all">
                            <Share2 className="h-4 w-4" />
                        </Button>
                        <div className="h-6 w-px bg-slate-200 dark:bg-white/10 mx-1" />
                        <Button
                            onClick={handleExport}
                            disabled={isExporting}
                            className="bg-primary hover:bg-primary/90 text-white font-black text-[10px] px-6 h-10 rounded-xl uppercase tracking-widest gap-2 shadow-xl shadow-primary/20 transition-all active:scale-95 border border-white/10"
                        >
                            {isExporting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
                            Compile
                        </Button>
                    </div>
                </div>

                {/* Report Canvas - Centered White Paper on Dark Desk */}
                <div className="flex-1 overflow-y-auto p-12 custom-scrollbar bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] bg-fixed">
                    <motion.div 
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="max-w-4xl mx-auto bg-white dark:bg-slate-50 shadow-2xl rounded-[4px] min-h-[1100px] p-16 md:p-24 relative"
                    >
                        {/* Title Section */}
                        <div className="space-y-10">
                            <div className="flex items-center justify-between">
                                <div className={cn("px-3 py-1 rounded text-[10px] font-black uppercase tracking-[0.2em] border",
                                    stakeholderMode === 'regulator' ? "bg-indigo-50 text-indigo-700 border-indigo-200" :
                                        stakeholderMode === 'payer' ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                                            stakeholderMode === 'hcp' ? "bg-violet-50 text-violet-700 border-violet-200" :
                                                "bg-slate-50 text-slate-400 border-slate-200"
                                )}>
                                    {config.objectiveTitle}
                                </div>
                                <div className="flex items-center gap-2 text-slate-400">
                                    <Fingerprint className="h-4 w-4" />
                                    <span className="text-[10px] font-mono font-bold uppercase">{report.digitalSignature?.slice(0, 8) || 'NX-772'}</span>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <h2 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tighter leading-[0.9] uppercase">
                                    Clinical Study <br /> Report <span className="text-primary italic">.</span>
                                </h2>
                                <p className="text-xl font-medium text-slate-500 tracking-tight border-l-4 border-primary/20 pl-6 py-2">
                                    {report.studyTitle}
                                </p>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-6 border-t border-slate-100">
                                <MetaBadge label="Protocol" value="V1.4.2" />
                                <MetaBadge label="Analysis" value="Doubly Robust" />
                                <MetaBadge label="Version" value="Pre-Submission" />
                                <MetaBadge label="Owner" value="ZS Helix Analyst" />
                            </div>
                        </div>

                        {/* Abstract */}
                        <div className="mt-16 p-10 rounded-2xl bg-slate-50 border border-slate-100 leading-relaxed italic text-slate-600 text-xl font-medium shadow-inner relative overflow-hidden group">
                            <div className="absolute top-0 left-0 w-2 h-full bg-primary/20 group-hover:bg-primary transition-colors" />
                            "{report.abstract}"
                        </div>

                        {/* Sections */}
                        <div className="mt-20 space-y-16">
                            {report.sections
                                .filter(section => activeSection === section.id)
                                .map((section) => (
                                    <motion.div
                                        key={section.id}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="space-y-8"
                                    >
                                        <div className="flex items-center justify-between pb-4 border-b-2 border-slate-900">
                                            <h4 className="text-2xl font-black text-slate-900 tracking-tighter uppercase">{section.title}</h4>
                                            <div className="flex gap-2">
                                                {section.citations.map((cite) => (
                                                    <span key={cite} className="text-[10px] font-mono bg-slate-100 text-slate-600 px-2 py-1 rounded flex items-center gap-1.5 border border-slate-200">
                                                        <ShieldCheck className="h-3 w-3 text-primary" />
                                                        {cite}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                        <p className="text-xl text-slate-700 font-medium leading-[1.8] tracking-tight text-justify selection:bg-primary/10 first-letter:text-5xl first-letter:font-black first-letter:mr-3 first-letter:float-left">
                                            {section.content}
                                        </p>
                                        <div className="flex items-center gap-6 pt-8 border-t border-dashed border-slate-200">
                                            <button className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-primary transition-all">
                                                <MessageSquare className="h-4 w-4" />
                                                Annotate Section
                                            </button>
                                            <button className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-primary transition-all">
                                                <Search className="h-4 w-4" />
                                                Verify Citation Source
                                            </button>
                                        </div>
                                    </motion.div>
                                ))}
                        </div>

                        {/* Paper Footer Aesthetic */}
                        <div className="absolute bottom-12 left-16 right-16 flex items-center justify-between border-t border-slate-100 pt-8 opacity-40">
                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Strictly Confidential - Internal Review</span>
                            <span className="text-[10px] font-mono font-bold text-slate-400">PAGE {report.sections.findIndex(s => s.id === activeSection) + 1} OF {report.sections.length}</span>
                        </div>
                    </motion.div>
                </div>
            </div>
        </div>
    )
}

function ChecklistItem({ label, status }: { label: string; status: "complete" | "pending" }) {
    return (
        <div className="flex items-center gap-4 group cursor-help">
            <div className={cn(
                "h-6 w-6 rounded-lg flex items-center justify-center transition-all border",
                status === "complete" ? "bg-success/10 border-success/20 text-success" : "bg-muted border-border text-muted-foreground group-hover:bg-warning/10 group-hover:border-warning/20 group-hover:text-warning"
            )}>
                {status === "complete" ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertCircle className="h-3.5 w-3.5" />}
            </div>
            <span className={cn(
                "text-[11px] font-bold tracking-tight transition-colors",
                status === "complete" ? "text-muted-foreground/60" : "text-muted-foreground group-hover:text-warning"
            )}>{label}</span>
        </div>
    )
}

function MetaBadge({ label, value }: { label: string; value: string }) {
    return (
        <div className="bg-transparent flex flex-col gap-1.5 p-1">
            <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{label}</span>
            <span className="text-sm font-bold text-foreground tracking-tighter">{value}</span>
        </div>
    )
}
