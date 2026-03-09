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
    FileCheck
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { motion, AnimatePresence } from "framer-motion"
import { CSRDraft, ReportSection } from "@/lib/agents/reporting-agent"

interface ReportingHubProps {
    report: CSRDraft
    onDownload: () => void
}

export function ReportingHub({ report, onDownload }: ReportingHubProps) {
    const [activeSection, setActiveSection] = useState<string>(report.sections[0].id)
    const [isExporting, setIsExporting] = useState(false)

    const handleExport = async () => {
        setIsExporting(true)
        await new Promise(resolve => setTimeout(resolve, 2000))
        setIsExporting(false)
        onDownload()
    }

    return (
        <div className="flex h-full bg-[#05081a] overflow-hidden rounded-[2rem] border border-white/5 shadow-2xl relative">
            {/* Terminal Scanline Effect Overlay */}
            <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%),linear-gradient(90deg,rgba(255,0,0,0.02),rgba(0,255,0,0.01),rgba(0,0,255,0.02))] z-[100] bg-[length:100%_2px,3px_100%]" />
            {/* Sidebar: Navigation & Checklist */}
            <div className="w-80 border-r border-border bg-muted/20 flex flex-col p-6 space-y-8 overflow-y-auto">
                <div className="space-y-4">
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Report Architecture</h3>
                    <div className="space-y-2">
                        {report.sections.map((section) => (
                            <button
                                key={section.id}
                                onClick={() => setActiveSection(section.id)}
                                className={cn(
                                    "w-full flex items-center justify-between p-3 rounded-xl transition-all text-left group",
                                    activeSection === section.id
                                        ? "bg-indigo-500/20 border border-indigo-500/40 text-white shadow-[0_0_15px_rgba(99,102,241,0.1)]"
                                        : "hover:bg-white/5 text-slate-400"
                                )}
                            >
                                <span className="text-[11px] font-black truncate pr-2 uppercase tracking-tight">{section.title}</span>
                                {section.status === "reviewed" ? (
                                    <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                                ) : (
                                    <motion.div
                                        animate={{ opacity: [1, 0.5, 1] }}
                                        transition={{ repeat: Infinity, duration: 2 }}
                                        className="h-1.5 w-1.5 rounded-full bg-amber-500"
                                    />
                                )}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="space-y-6 pt-6 border-t border-border">
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-emerald-400">Submission Package</h3>
                    <div className="space-y-4">
                        <ChecklistItem label="TARGET 2025 Checklist" status="complete" />
                        <ChecklistItem label="Reconciliation Certificate" status="complete" />
                        <ChecklistItem label="Audit Log Hash (SHA-256)" status="complete" />
                        <ChecklistItem label="PICO Methodology Doc" status="complete" />
                        <ChecklistItem label="Adverse Event Narrative" status="pending" />
                    </div>
                </div>

                <div className="mt-auto pt-6">
                    <div className="p-4 rounded-2xl bg-indigo-500/5 border border-indigo-500/20 space-y-3">
                        <div className="flex items-center justify-between font-black text-[10px] uppercase text-indigo-400">
                            <span>Regulatory Score</span>
                            <span>{report.complianceScore}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${report.complianceScore}%` }}
                                className="h-full bg-indigo-500"
                            />
                        </div>
                        <p className="text-[9px] text-muted-foreground leading-relaxed italic">
                            High alignment with EMA/FDA RWE Guidance (Jan 2025).
                        </p>
                    </div>
                </div>
            </div>

            {/* Main Content: Writer View */}
            <div className="flex-1 flex flex-col min-w-0 bg-[#020617]">
                {/* Fixed Toolbar */}
                <div className="h-14 border-b border-border/50 flex items-center justify-between px-8 bg-muted/30 backdrop-blur-md sticky top-0 z-10">
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                            <FileCheck className="h-4 w-4 text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.3)]" />
                            <span className="text-[11px] font-black uppercase tracking-[0.2em] text-white drop-shadow-md">CSR Drafting Terminal</span>
                        </div>
                        <div className="h-4 w-px bg-white/10" />
                        <span className="text-[10px] font-mono text-slate-400 font-bold tracking-tight">FORMAT: FDA-ICH-E3 v.2025</span>
                    </div>

                    <div className="flex items-center gap-2">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-white hover:bg-white/5">
                            <Printer className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-white hover:bg-white/5">
                            <Share2 className="h-4 w-4" />
                        </Button>
                        <Button
                            onClick={handleExport}
                            disabled={isExporting}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-black text-[10px] px-6 h-9 rounded-xl uppercase tracking-widest gap-2"
                        >
                            {isExporting ? <Loader2 className="h-3 w-3 animate-spin" /> : <Download className="h-3 w-3" />}
                            Compile Package
                        </Button>
                    </div>
                </div>

                {/* Report Canvas */}
                <div className="flex-1 overflow-y-auto p-12 custom-scrollbar">
                    <div className="max-w-3xl mx-auto space-y-12 pb-24">
                        {/* Title Section */}
                        <div className="space-y-6">
                            <div className="h-1 w-20 bg-indigo-500 rounded-full" />
                            <h2 className="text-4xl font-black text-white tracking-tighter leading-tight drop-shadow-sm">
                                Clinical Study Report: <br />
                                <span className="text-slate-400">{report.studyTitle}</span>
                            </h2>
                            <div className="flex flex-wrap gap-4 pt-4">
                                <MetaBadge label="Protocol" value="V1.4.2" />
                                <MetaBadge label="Analysis" value="Doubly Robust" />
                                <MetaBadge label="Version" value="Pre-Submission" />
                                <MetaBadge label="Owner" value="ZS Helix Analyst" />
                                {report.digitalSignature && (
                                    <MetaBadge label="Audit Signature (Module C)" value={report.digitalSignature.slice(0, 12) + '...'} />
                                )}
                            </div>
                        </div>

                        {/* Abstract */}
                        <div className="p-10 rounded-[2.5rem] bg-indigo-500/5 border border-indigo-500/10 leading-relaxed italic text-slate-300 text-xl font-medium shadow-inner relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500/30" />
                            "{report.abstract}"
                        </div>

                        {/* Sections */}
                        <div className="space-y-16">
                            {report.sections.map((section) => (
                                <motion.div
                                    key={section.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    className={cn(
                                        "space-y-6 transition-all",
                                        activeSection === section.id ? "opacity-100" : "opacity-30 hover:opacity-100"
                                    )}
                                >
                                    <div className="flex items-center justify-between">
                                        <h4 className="text-xl font-black text-white tracking-tight">{section.title}</h4>
                                        <div className="flex gap-2">
                                            {section.citations.map((cite) => (
                                                <span key={cite} className="text-[10px] font-mono bg-indigo-500/20 text-indigo-400 px-2 py-0.5 rounded-full flex items-center gap-1 border border-indigo-500/20">
                                                    <ShieldCheck className="h-2.5 w-2.5" />
                                                    {cite}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                    <p className="text-lg text-slate-200 font-medium leading-[1.8] tracking-tight text-justify drop-shadow-sm selection:bg-indigo-500/30">
                                        {section.content}
                                    </p>
                                    <div className="flex items-center gap-4 pt-4">
                                        <button className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-indigo-400 transition-colors">
                                            <MessageSquare className="h-3 w-3" />
                                            Annotate
                                        </button>
                                        <button className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-indigo-400 transition-colors">
                                            <Search className="h-3 w-3" />
                                            Verify Citation
                                        </button>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

function ChecklistItem({ label, status }: { label: string; status: "complete" | "pending" }) {
    return (
        <div className="flex items-center gap-3 group cursor-help">
            <div className={cn(
                "h-5 w-5 rounded-lg flex items-center justify-center transition-all",
                status === "complete" ? "bg-emerald-500/10 text-emerald-500" : "bg-muted text-muted-foreground group-hover:bg-amber-500/10 group-hover:text-amber-500"
            )}>
                {status === "complete" ? <CheckCircle2 className="h-3 w-3" /> : <AlertCircle className="h-3 w-3" />}
            </div>
            <span className={cn(
                "text-[10px] font-bold tracking-tight",
                status === "complete" ? "text-muted-foreground/70" : "text-muted-foreground group-hover:text-amber-500"
            )}>{label}</span>
        </div>
    )
}

function MetaBadge({ label, value }: { label: string; value: string }) {
    return (
        <div className="px-5 py-2.5 bg-white/5 border border-white/10 rounded-2xl flex flex-col gap-1.5 shadow-sm backdrop-blur-sm">
            <span className="text-[8px] font-black uppercase tracking-[0.2em] text-indigo-400/80 italic">{label}</span>
            <span className="text-[11px] font-black text-slate-200 tracking-tight">{value}</span>
        </div>
    )
}
