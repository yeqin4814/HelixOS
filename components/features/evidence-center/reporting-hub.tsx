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
    Fingerprint,
    Zap,
    Sparkles
} from "lucide-react"
import { Button } from "@/components/atomic/button"
import { cn } from "@/lib/utils"
import { motion, AnimatePresence } from "framer-motion"
import { CSRDraft, ReportSection } from "@/packages/core/agents/src/reporting-agent"
import { StakeholderType } from "@/lib/evidence-center/types"
import { Badge } from "@/components/atomic/badge"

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
        <div className="px-8 py-6 space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-700 pb-12">
            {/* Header Toolbar */}
            <div className="flex items-center justify-between pb-4 border-b border-border">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 shadow-inner">
                        <FileText className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                        <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest">Reporting Hub</h2>

                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <Button variant="ghost" size="icon" className="h-10 w-10 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-xl">
                        <Printer className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-10 w-10 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-xl">
                        <Share2 className="h-4 w-4" />
                    </Button>
                    <div className="h-6 w-px bg-border mx-2" />
                    <Button
                        onClick={handleExport}
                        disabled={isExporting}
                        className="bg-primary hover:bg-primary/90 text-white font-black text-[10px] px-8 h-10 rounded-xl uppercase tracking-widest gap-2 shadow-lg shadow-primary/20 transition-all active:scale-95"
                    >
                        {isExporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                        {isExporting ? "Compiling..." : "Compile CSR"}
                    </Button>
                </div>
            </div>

            <div className="flex gap-8 min-h-[800px]">
                {/* Sidebar Navigation */}
                <div className="w-80 space-y-8 flex-shrink-0">
                    <div className="p-8 rounded-[2.5rem] bg-card/40 backdrop-blur-md border border-border shadow-premium space-y-6">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20">
                                <Hash className="h-4 w-4 text-primary" />
                            </div>
                            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-900">Report Matrix</h3>
                        </div>
                        
                        <div className="space-y-3">
                            {report.sections.map((section) => (
                                <button
                                    key={section.id}
                                    onClick={() => setActiveSection(section.id)}
                                    className={cn(
                                        "w-full flex items-center justify-between p-4 rounded-2xl transition-all text-left border",
                                        activeSection === section.id
                                            ? "bg-white dark:bg-slate-900 border-primary/20 shadow-md text-slate-900"
                                            : "bg-transparent border-transparent text-slate-500 hover:bg-slate-50"
                                    )}
                                >
                                    <span className={cn(
                                        "text-xs font-black uppercase tracking-tight truncate",
                                        activeSection === section.id ? "text-primary" : "text-slate-500"
                                    )}>{section.title}</span>
                                    {section.status === "reviewed" ? (
                                        <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                                    ) : (
                                        <div className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="p-8 rounded-[2.5rem] bg-indigo-600 text-white shadow-xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                            <ShieldCheck className="h-16 w-16" />
                        </div>
                        <div className="relative z-10 space-y-6">
                            <div className="flex items-center gap-3">
                                <ShieldCheck className="h-5 w-5 opacity-60" />
                                <span className="text-[10px] font-black uppercase tracking-[0.2em]">Compliance Engine</span>
                            </div>
                            
                            <div className="space-y-4">
                                <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest opacity-80">
                                    <span>Regulatory Audit</span>
                                    <span className="tabular-nums">{report.complianceScore}%</span>
                                </div>
                                <div className="w-full h-1.5 bg-white/20 rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${report.complianceScore}%` }}
                                        className="h-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.6)]"
                                    />
                                </div>
                            </div>

                            <div className="space-y-3">
                                <ChecklistItem label="TARGET 2025 Audit" status="complete" />
                                <ChecklistItem label="Audit Log Trace" status="complete" />
                                <ChecklistItem label="Adverse Event Narr" status="pending" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Report Canvas */}
                <div className="flex-1 rounded-[2.5rem] bg-slate-100 dark:bg-slate-900 border border-border p-12 overflow-y-auto relative shadow-inner">
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="max-w-3xl mx-auto bg-white shadow-2xl rounded-sm min-h-[1100px] p-16 md:p-20 relative flex flex-col"
                    >
                        {/* Title Section */}
                        <div className="space-y-8">
                            <div className="flex items-center gap-2 text-slate-400">
                                <Fingerprint className="h-4 w-4" />
                                <span className="text-[10px] font-mono font-bold uppercase">{report.digitalSignature?.slice(0, 8) || 'NX-772'}</span>
                            </div>

                            <div className="space-y-4">
                                <h2 className="text-4xl font-black text-slate-900 tracking-tighter leading-none uppercase">
                                    Clinical Study Report <span className="text-primary italic">.</span>
                                </h2>
                                <p className="text-lg font-bold text-slate-500 tracking-tight border-l-4 border-primary/20 pl-6 py-1 uppercase italic">
                                    {report.studyTitle}
                                </p>
                            </div>

                            <div className="grid grid-cols-4 gap-4 pt-6 border-t border-slate-100">
                                <MetaBadge label="Protocol" value="V1.4.2" />
                                <MetaBadge label="Analysis" value="Doubly Robust" />
                                <MetaBadge label="Version" value="Pre-Submission" />
                                <MetaBadge label="Owner" value="ZS Helix" />
                            </div>
                        </div>

                        {/* Abstract */}
                        <div className="mt-12 p-8 rounded-2xl bg-slate-50 border border-slate-100 italic text-slate-600 text-lg font-medium shadow-inner relative overflow-hidden group">
                            <div className="absolute top-0 left-0 w-1.5 h-full bg-primary/20" />
                            "{report.abstract}"
                        </div>

                        {/* Sections */}
                        <div className="mt-16 flex-1 space-y-12">
                            {report.sections
                                .filter(section => activeSection === section.id)
                                .map((section) => (
                                    <motion.div
                                        key={section.id}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="space-y-6"
                                    >
                                        <div className="flex items-center justify-between pb-3 border-b-2 border-slate-900">
                                            <h4 className="text-xl font-black text-slate-900 tracking-tight uppercase">{section.title}</h4>
                                            <div className="flex gap-2">
                                                {section.citations.map((cite) => (
                                                    <Badge key={cite} className="text-[9px] font-black uppercase tracking-widest bg-slate-100 text-slate-600 border border-slate-200">
                                                        {cite}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </div>
                                        <p className="text-lg text-slate-700 font-medium leading-relaxed text-justify first-letter:text-4xl first-letter:font-black first-letter:mr-2 first-letter:float-left">
                                            {section.content}
                                        </p>
                                    </motion.div>
                                ))}
                        </div>

                        {/* Paper Footer */}
                        <div className="mt-12 pt-8 border-t border-slate-100 flex items-center justify-between opacity-30">
                            <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Strictly Confidential - Internal Review</span>
                            <span className="text-[9px] font-mono font-bold text-slate-400">PAGE {report.sections.findIndex(s => s.id === activeSection) + 1} OF {report.sections.length}</span>
                        </div>
                    </motion.div>
                </div>
            </div>
        </div>
    )
}

function ChecklistItem({ label, status }: { label: string; status: "complete" | "pending" }) {
    return (
        <div className="flex items-center gap-3 group opacity-80 hover:opacity-100 transition-opacity">
            <div className={cn(
                "h-5 w-5 rounded-lg flex items-center justify-center border",
                status === "complete" ? "bg-white/10 border-white/20" : "bg-transparent border-white/10"
            )}>
                {status === "complete" ? <CheckCircle2 className="h-3 w-3" /> : <AlertCircle className="h-3 w-3" />}
            </div>
            <span className={cn(
                "text-[10px] font-black uppercase tracking-widest",
                status === "complete" ? "opacity-60" : "opacity-100"
            )}>{label}</span>
        </div>
    )
}

function MetaBadge({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex flex-col gap-1">
            <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">{label}</span>
            <span className="text-xs font-black text-slate-900 tracking-tight uppercase">{value}</span>
        </div>
    )
}
